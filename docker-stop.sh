#!/bin/bash

echo "Stopping EduPlatform containers..."
docker-compose down

echo ""
echo "Containers stopped!"
echo ""
echo "To remove volumes as well, run:"
echo "  docker-compose down -v"
echo ""
