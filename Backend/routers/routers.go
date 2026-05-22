package routers

import (
	"net/http"
	"yavuzlar/controllers"
)

func Routes() {
	http.HandleFunc("POST /api/v1/register", controllers.KayitOl)
	http.HandleFunc("POST /api/v1/login", controllers.GirisYap)
	http.HandleFunc("GET /api/v1/todos", controllers.YetkiKontrol(controllers.TodolariGetir))
	http.HandleFunc("POST /api/v1/todos", controllers.YetkiKontrol(controllers.TodoOlustur))
	http.HandleFunc("PUT /api/v1/todos/{id}", controllers.YetkiKontrol(controllers.TodoGuncelle))
	http.HandleFunc("DELETE /api/v1/todos/{id}", controllers.YetkiKontrol(controllers.TodoSil))
}
