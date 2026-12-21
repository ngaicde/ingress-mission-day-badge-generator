package main

import (
	"io/fs"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

func serve(root *os.Root) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Content-Security-Policy", policy)
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		if r.Method != "GET" && r.Method != "HEAD" {
			h.Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", 405)
			return
		}
		name := strings.TrimPrefix(r.URL.Path, "/")
		if name == "" {
			name = "index.html"
		}
		if !fs.ValidPath(strings.TrimSuffix(name, "/")) || strings.ContainsAny(name, "\\\x00") {
			http.NotFound(w, r)
			return
		}
		file, err := root.Open(name)
		var stat fs.FileInfo
		if err == nil {
			defer file.Close()
			stat, err = file.Stat()
		}
		cache := "public, max-age=300"
		if err != nil || !stat.Mode().IsRegular() || r.URL.Path == "/" {
			file, err = root.Open("index.html")
			if err != nil {
				http.NotFound(w, r)
				return
			}
			defer file.Close()
			stat, err = file.Stat()
			if err != nil || !stat.Mode().IsRegular() {
				http.NotFound(w, r)
				return
			}
			cache = "no-cache"
		} else if strings.HasPrefix(name, "assets/") {
			cache = "public, max-age=31536000, immutable"
		}
		h.Set("Cache-Control", cache)
		http.ServeContent(w, r, stat.Name(), stat.ModTime(), file)
	}
}

func main() {
	root, err := os.OpenRoot("dist")
	if err != nil {
		log.Fatal(err)
	}
	defer root.Close()
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}
	s := http.Server{Addr: ":" + port, Handler: serve(root), ReadHeaderTimeout: 5 * time.Second, IdleTimeout: time.Minute}
	log.Fatal(s.ListenAndServe())
}

const policy = "default-src 'self'; script-src 'self'; worker-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
