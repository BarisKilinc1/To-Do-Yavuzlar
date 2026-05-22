package database

import (
	"os"
	"time"
	"yavuzlar/Backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() *gorm.DB {
	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" {
		dbHost = "localhost"
	}
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "5432"
	}
	dbUser := os.Getenv("DB_USER")
	if dbUser == "" {
		dbUser = "postgres"
	}
	dbPassword := os.Getenv("DB_PASSWORD")
	if dbPassword == "" {
		dbPassword = "todo_yavuzlar"
	}
	dbName := os.Getenv("DB_NAME")
	if dbName == "" {
		dbName = "tododb"
	}

	dsn := "host=" + dbHost + " user=" + dbUser + " password=" + dbPassword + " dbname=" + dbName + " port=" + dbPort + " sslmode=disable"

	for i := 0; i < 15; i++ {
		if db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{}); err == nil {
			if sqlDB, err := db.DB(); err == nil && sqlDB.Ping() == nil {
				DB = db
				break
			}
		}
		time.Sleep(2 * time.Second)
	}

	DB.AutoMigrate(&models.Todo{}, &models.User{})

	return DB
}
