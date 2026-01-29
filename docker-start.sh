#!/bin/bash

echo "Starting EduPlatform with Docker..."
echo ""
echo "Building and starting containers..."

docker-compose up --build -d

echo ""
echo "Waiting for services to start..."
sleep 5

echo ""
echo "===================================="
echo "EduPlatform is now running!"
echo "===================================="
echo ""
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:8000"
echo "Admin:    http://localhost:8000/admin"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop:"
echo "  docker-compose down"
echo ""
echo "To stop and remove volumes:"
echo "  docker-compose down -v"
echo ""
