package main

import (
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func TestServer(t *testing.T) {
	dir := t.TempDir()
	if err := os.Mkdir(dir+"/assets", 0755); err != nil {
		t.Fatal(err)
	}
	for name, data := range map[string]string{"index.html": "app", "assets/a.js": "script", "a.png": "img"} {
		if err := os.WriteFile(dir+"/"+name, []byte(data), 0644); err != nil {
			t.Fatal(err)
		}
	}
	root, err := os.OpenRoot(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer root.Close()
	for _, c := range []struct {
		url, body, cache string
		code             int
	}{{"/", "app", "no-cache", 200}, {"/edit/x", "app", "no-cache", 200}, {"/assets/a.js", "script", "immutable", 200}, {"/a.png", "img", "300", 200}, {"/%2e%2e/x", "", "", 404}} {
		w := httptest.NewRecorder()
		serve(root)(w, httptest.NewRequest("GET", c.url, nil))
		if w.Code != c.code || !strings.Contains(w.Header().Get("Cache-Control"), c.cache) || w.Header().Get("Content-Security-Policy") != policy || c.code == 200 && w.Body.String() != c.body {
			t.Errorf("%s: %v", c.url, w)
		}
	}
}
