package models

import (
	"regexp"
	"strings"
	"unicode/utf8"
)

type Product struct {
	ID, Name string
	Price    int
}
type Item struct {
	ID       string
	Quantity int
}
type Request struct {
	Name, Phone, Email, Comment string
	Consent                     bool
	Version                     string
	Items                       []Item
}

var name = regexp.MustCompile(`^[\pL][\pL '’.-]{1,79}$`)
var phone = regexp.MustCompile(`^\+7[3489][0-9]{9}$`)
var email = regexp.MustCompile("^[a-zA-Z0-9_%+.-]+@[a-zA-Z0-9-]+(\\.[a-zA-Z0-9-]+)*\\.[A-Za-z]{2,63}$")

func (r *Request) Validate(products map[string]Product) (int, bool) {
	r.Name = strings.TrimSpace(r.Name)
	r.Email = strings.TrimSpace(r.Email)
	if !r.Consent || r.Version != "v1" || !name.MatchString(r.Name) || !phone.MatchString(r.Phone) || len(r.Email) > 254 || !email.MatchString(r.Email) || strings.Contains(r.Email, "..") || strings.ContainsRune(r.Comment, 0) || utf8.RuneCountInString(r.Comment) > 1000 || len(r.Items) == 0 || len(r.Items) > 50 {
		return 0, false
	}
	total := 0
	seen := map[string]bool{}
	for _, i := range r.Items {
		p, ok := products[i.ID]
		if !ok || seen[i.ID] || i.Quantity < 1 || i.Quantity > 20 {
			return 0, false
		}
		seen[i.ID] = true
		total += p.Price * i.Quantity
	}
	return total, true
}
