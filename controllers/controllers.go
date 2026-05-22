package controllers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	backend "yavuzlar/Backend"
	"yavuzlar/Backend/database"
	"yavuzlar/Backend/models"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

type GenericRequest struct {
	Username  string `json:"username"`
	Password  string `json:"password"`
	Title     string `json:"title"`
	Completed bool   `json:"completed"`
}

func KayitOl(w http.ResponseWriter, r *http.Request) {
	var req GenericRequest
	json.NewDecoder(r.Body).Decode(&req)

	var tumKullanicilar []models.User
	database.DB.Find(&tumKullanicilar)

	var varMi bool = false
	for i := 0; i < len(tumKullanicilar); i++ {
		if tumKullanicilar[i].Username == req.Username {
			varMi = true
			break
		}
	}

	if varMi {
		w.Write([]byte(`{"message": "bu kullanici zaten var"}`))
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), 10)

	newUser := models.User{
		ID:       uuid.New(),
		Username: req.Username,
		Password: string(hash),
	}
	database.DB.Create(&newUser)

	w.Write([]byte(`{"message": "Kayıt Başarılı"}`))
}

func GirisYap(w http.ResponseWriter, r *http.Request) {
	var req GenericRequest
	json.NewDecoder(r.Body).Decode(&req)

	var tumKullanicilar []models.User
	database.DB.Find(&tumKullanicilar)

	var bulunan models.User
	var buldukMu bool = false
	for i := 0; i < len(tumKullanicilar); i++ {
		if tumKullanicilar[i].Username == req.Username {
			bulunan = tumKullanicilar[i]
			buldukMu = true
			break
		}
	}

	if !buldukMu {
		w.Write([]byte(`{"message": "kullanici bulunamadi"}`))
		return
	}

	err := bcrypt.CompareHashAndPassword([]byte(bulunan.Password), []byte(req.Password))
	if err != nil {
		w.Write([]byte(`{"message": "sifre yanlis"}`))
		return
	}

	token := backend.TokenOlustur(bulunan.Username)
	w.Write([]byte(`{"token": "` + token + `"}`))
}

func YetkiKontrol(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		tokenString := r.Header.Get("Authorization")

		tokenString = strings.Replace(tokenString, "Bearer ", "", 1)

		username := backend.TokenDogrula(tokenString)
		if username == "" {
			w.Write([]byte(`{"message": "yetkiniz yok"}`))
			return
		}

		r.Header.Set("Logged-In-User", username)

		next(w, r)
	}
}

func TodolariGetir(w http.ResponseWriter, r *http.Request) {
	username := r.Header.Get("Logged-In-User")

	var hepsi []models.Todo
	database.DB.Find(&hepsi)

	var benimkiler []models.Todo
	for i := 0; i < len(hepsi); i++ {
		if hepsi[i].Username == username {
			benimkiler = append(benimkiler, hepsi[i])
		}
	}

	json.NewEncoder(w).Encode(benimkiler)
}

func TodoOlustur(w http.ResponseWriter, r *http.Request) {
	username := r.Header.Get("Logged-In-User")

	var req GenericRequest
	json.NewDecoder(r.Body).Decode(&req)

	todo := models.Todo{
		ID:        uuid.New(),
		Title:     req.Title,
		Completed: false,
		Username:  username,
		CreatedAt: time.Now(),
	}

	database.DB.Create(&todo)

	json.NewEncoder(w).Encode(todo)
}

func TodoGuncelle(w http.ResponseWriter, r *http.Request) {
	idStr := r.PathValue("id")

	var req GenericRequest
	json.NewDecoder(r.Body).Decode(&req)

	var tumTodo []models.Todo
	database.DB.Find(&tumTodo)

	var guncellenecek models.Todo
	var buldukMu bool = false
	for i := 0; i < len(tumTodo); i++ {
		if tumTodo[i].ID.String() == idStr {
			guncellenecek = tumTodo[i]
			buldukMu = true
			break
		}
	}

	if buldukMu {
		guncellenecek.Title = req.Title
		guncellenecek.Completed = req.Completed
		database.DB.Save(&guncellenecek)
		w.Write([]byte(`{"message": "guncellendi"}`))
	} else {
		w.Write([]byte(`{"message": "guncellenemedi"}`))
	}
}

func TodoSil(w http.ResponseWriter, r *http.Request) {
	idStr := r.PathValue("id")

	var tumTodo []models.Todo
	database.DB.Find(&tumTodo)

	var silinecek models.Todo
	var buldukMu bool = false
	for i := 0; i < len(tumTodo); i++ {
		if tumTodo[i].ID.String() == idStr {
			silinecek = tumTodo[i]
			buldukMu = true
			break
		}
	}

	if buldukMu {
		database.DB.Delete(&silinecek)
		w.Write([]byte(`{"message": "silindi"}`))
	} else {
		w.Write([]byte(`{"message": "silinemedi"}`))
	}
}
