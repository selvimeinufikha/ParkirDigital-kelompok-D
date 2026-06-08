package main

import (
	"database/sql"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
)

type Vehicle struct {
	ID    int    `json:"id"`
	Plate string `json:"plate"`
	Type  string `json:"type"`
}

var db *sql.DB

func initDB() {

	dsn := "root:root@tcp(vehicle-db:3306)/vehicle_db"

	var err error

	db, err = sql.Open("mysql", dsn)

	if err != nil {
		log.Fatal(err)
	}

	createTable := `
	CREATE TABLE IF NOT EXISTS vehicles (
		id INT AUTO_INCREMENT PRIMARY KEY,
		plate VARCHAR(50),
		type VARCHAR(50)
	)
	`

	_, err = db.Exec(createTable)

	if err != nil {
		log.Fatal(err)
	}

	var count int

	db.QueryRow(
		"SELECT COUNT(*) FROM vehicles",
	).Scan(&count)

	if count == 0 {

		db.Exec(`
		INSERT INTO vehicles (plate,type)
		VALUES
		('B1234ABC','Car'),
		('D5678XYZ','Motorcycle')
		`)
	}
}

func main() {

	initDB()

	r := gin.Default()

	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"service": "vehicle-service",
			"language": "Go",
			"database": "MySQL",
		})
	})

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"service": "vehicle-service",
			"status":  "healthy",
		})
	})

	r.GET("/vehicles", func(c *gin.Context) {

		rows, err := db.Query(`
		SELECT id, plate, type
		FROM vehicles
		ORDER BY id
		`)

		if err != nil {
			c.JSON(http.StatusInternalServerError,
				gin.H{
					"error": err.Error(),
				})
			return
		}

		defer rows.Close()

		var vehicles []Vehicle

		for rows.Next() {

			var vehicle Vehicle

			rows.Scan(
				&vehicle.ID,
				&vehicle.Plate,
				&vehicle.Type,
			)

			vehicles = append(
				vehicles,
				vehicle,
			)
		}

		c.JSON(http.StatusOK, gin.H{
			"data": vehicles,
		})
	})

	r.POST("/vehicles", func(c *gin.Context) {

		var vehicle Vehicle

		if err := c.BindJSON(&vehicle); err != nil {

			c.JSON(
				http.StatusBadRequest,
				gin.H{
					"error": err.Error(),
				},
			)

			return
		}

		result, err := db.Exec(
			"INSERT INTO vehicles (plate,type) VALUES (?,?)",
			vehicle.Plate,
			vehicle.Type,
		)

		if err != nil {

			c.JSON(
				http.StatusInternalServerError,
				gin.H{
					"error": err.Error(),
				},
			)

			return
		}

		id, _ := result.LastInsertId()

		c.JSON(
			http.StatusCreated,
			gin.H{
				"id": id,
			},
		)
	})

	r.Run(":8080")
}