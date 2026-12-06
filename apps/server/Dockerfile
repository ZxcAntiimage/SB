FROM golang:1.27.4-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -mod=readonly -trimpath -o /out/shop ./cmd

FROM alpine:3.22
RUN apk add --no-cache ca-certificates
COPY --from=build /out/shop /usr/local/bin/shop
USER 65534:65534
ENTRYPOINT ["/usr/local/bin/shop"]
