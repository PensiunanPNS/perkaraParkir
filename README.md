# Smart Parking System 🚗

A microservices-based Smart Parking System built to fulfill Midterm Exam (UTS) requirements. The project is fully containerized using Docker Compose and features an API Gateway, Spot Management Provider, Ticketing Consumer, and a minimalist frontend dashboard.

## 🏗️ Architecture

The system consists of the following containerized services:

1. **Frontend (`parking-frontend`) - Port 80**
   - Served via Nginx.
   - Minimalist, modern UI built with plain HTML, Vanilla JS, and Tailwind CSS.
   - Auto-refreshes data every 5 seconds.
2. **API Gateway (`parking-api-gateway`) - Port 3000**
   - Node.js/Express application using `http-proxy-middleware`.
   - Single entry point for all API requests.
   - Hosts the unified Swagger UI documentation at `/api-docs`.
3. **Spot Service (`parking-spot-service`) - Port 3001**
   - Node.js/Express + MongoDB.
   - Provider service for parking spots.
   - Handles CRUD operations for parking spots (Add, Edit, Delete, List).
4. **Ticketing Service (`parking-ticketing-service`) - Port 3002**
   - Node.js/Express + MongoDB.
   - Consumer service.
   - Manages vehicle entry and exit. Communicates internally with the Spot Service via the API Gateway to find available spots and update their status.
5. **Database (`parking-mongo`) - Internal Port 27017**
   - Official MongoDB image.
   - Stores spots and tickets.

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js, Mongoose, Axios
- **Frontend:** HTML5, Vanilla JavaScript, Tailwind CSS (via CDN)
- **Database:** MongoDB
- **Infrastructure:** Docker, Docker Compose, Nginx
- **API Documentation:** Swagger UI (`swagger-ui-express`, OpenAPI 3.0)

## ✨ Features

- **Dashboard:** Live view of all parking spots and their current status (Available/Occupied).
- **Spot Management:** Add, edit (rename or change status manually), and delete parking spots.
- **Vehicle Entry:** Enter a license plate to automatically assign the next available parking spot and issue a ticket.
- **Vehicle Exit:** Click "Exit" on active tickets to free up the assigned spot and record the exit time. Gracefully handles scenarios where the original spot was deleted.
- **Unified Documentation:** Complete OpenAPI 3.0 spec accessible through the API Gateway.
- **Auto-Seeding:** Automatically seeds the database with initial spots (A1, A2, B1, B2) on first run if the collection is empty.

## 🚀 Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Installation & Execution

1. Clone or navigate to the project directory:
   ```bash
   cd perkaraParkir
   ```

2. Build and start the containers using Docker Compose:
   ```bash
   docker-compose up -d --build
   ```

3. Access the application:
   - **Frontend Dashboard:** [http://localhost](http://localhost)
   - **API Documentation (Swagger UI):** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

4. To stop the application:
   ```bash
   docker-compose down
   ```

## 📚 API Endpoints

All endpoints are accessible via the API Gateway at `http://localhost:3000`. For full interactive documentation, visit `/api-docs`.

### Spots (`/api/spots`)
- `GET /api/spots` - List all spots (Supports `?status=AVAILABLE` filter)
- `POST /api/spots` - Create a new spot
- `GET /api/spots/:spotId` - Get a specific spot
- `PUT /api/spots/:spotId` - Update a spot (rename or change status)
- `DELETE /api/spots/:spotId` - Delete a spot

### Tickets (`/api/tickets`)
- `GET /api/tickets` - List all tickets (newest first)
- `POST /api/tickets/entry` - Process vehicle entry (assigns spot & creates ticket)
- `GET /api/tickets/:ticketId` - Get ticket details
- `PUT /api/tickets/:ticketId/exit` - Process vehicle exit (frees spot & marks ticket EXITED)

## 📁 Directory Structure

```text
perkaraParkir/
├── docker-compose.yml
├── api-gateway/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js          # Gateway proxy config
│       └── swagger.js        # OpenAPI spec
├── spot-service/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js          # Server entry
│       ├── seed.js           # Auto-seeder
│       ├── models/spot.js    # Spot schema
│       └── routes/spots.js   # Spot CRUD logic
├── ticketing-service/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js          # Server entry
│       ├── models/ticket.js  # Ticket schema
│       └── routes/tickets.js # Entry & Exit logic
└── frontend/
    ├── Dockerfile            # Nginx setup
    ├── nginx.conf
    └── public/
        └── index.html        # UI dashboard
```
