FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /api ./cmd
FROM alpine:3.23
RUN apk add --no-cache ca-certificates
COPY --from=build /api /api
USER nobody
ENTRYPOINT ["/api"]
