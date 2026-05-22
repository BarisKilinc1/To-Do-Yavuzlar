package backend

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var jwtKey = []byte("yavuzlar_todo_odevi")

func TokenOlustur(kullaniciAdi string) string {
	iddaa := jwt.MapClaims{
		"username": kullaniciAdi,
		"exp":      time.Now().Add(24 * time.Hour).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, iddaa)
	tokenString, _ := token.SignedString(jwtKey)
	return tokenString
}
func TokenDogrula(tokenMetni string) string {

	token, _ := jwt.Parse(tokenMetni, func(token *jwt.Token) (interface{}, error) {
		return jwtKey, nil
	})

	iddialar, _ := token.Claims.(jwt.MapClaims)
	kullanici := iddialar["username"].(string)
	return kullanici
}
