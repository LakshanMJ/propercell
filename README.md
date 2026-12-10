
# Propercell

A full-stack shop management system designed for mobile phone and accessories retailers. Propercell brings inventory management, procurement, warehouse operations, and sales into one centralized application.

The system is built with a React and TypeScript frontend and a Spring Boot REST API backed by PostgreSQL. It is designed to support day-to-day retail operations, from requesting stock and purchasing from suppliers to receiving goods into warehouses and managing sales.

## Application Preview

![Propercell Login](propercell-frontend/src/assets/images/login.png)

## Features

### Inventory Management

- Manage products and product categories.
- Maintain stock quantities across multiple warehouses.
- Track stock movements, including stock received, issued, and transferred.
- Maintain stock movement history.
- Manage product selling prices centrally.

### Warehouse Management

- Create and manage multiple warehouses.
- Assign users to specific warehouses.
- Support warehouse-scoped operations.
- Track inventory at individual warehouse level.

### Procurement Management

- Create and manage purchase requests (PRs).
- Review and approve purchase requests.
- Consolidate approved purchase requests into purchase orders (POs).
- Manage supplier information.
- Track purchase order approval and receiving progress.
- Record supplier delivery notes (DNs).
- Record goods received notes (GRNs).
- Track received, accepted, and rejected quantities.
- Update warehouse stock based on accepted quantities.

### Sales Management

- Manage retail sales operations.
- Track sales against available inventory.
- Integrate sales operations with stock management.

### User and Role Management

- Manage application users.
- Assign roles and permissions.
- Support role-based access for different operational responsibilities.
- Associate users with warehouses where applicable.

## Application Screenshots

### Sales
![Sales](propercell-frontend/src/assets/images/sale.png)

### Inventory Management
![Products](propercell-frontend/src/assets/images/products.png)

### Procurement Management
![Purchase Orders](propercell-frontend/src/assets/images/purchase-orders.png)

### Warehouse Management
![Warehouses](propercell-frontend/src/assets/images/warehouses.png)

### Sales Management
![Sales](propercell-frontend/src/assets/images/sales.png)

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Mantine UI
- React Router
- Axios

### Backend

- Java 21
- Spring Boot 4
- Spring Security
- Spring Data JPA / Hibernate
- Maven
- JWT-based authentication

### Database

- PostgreSQL

## Architecture

Propercell follows a separate frontend and backend architecture.

- **Frontend:** React and TypeScript application responsible for the user interface and API communication.
- **Backend:** Spring Boot REST API handling business logic, authentication, authorization, and data operations.
- **Database:** PostgreSQL for persistent application data.

The frontend communicates with the backend through REST APIs.

## Project Structure

```text
Propercell/
├── propercell-frontend/       # React + TypeScript frontend
│   ├── public/                # Static public assets
│   └── src/
│       ├── api/                # API communication
│       ├── assets/             # Images and static assets
│       ├── components/         # Reusable UI components
│       ├── features/           # Feature-specific functionality
│       ├── layouts/            # Application layouts
│       ├── pages/              # Application pages
│       └── utils/              # Utility functions
│
├── propercell-backend/        # Spring Boot REST API
│   └── src/
│       └── main/
│           ├── java/           # Backend source code
│           └── resources/      # Application configuration
│
└── .gitignore
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Java 21 or later
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/LakshanMJ/propercell.git
cd propercell
```

### 2. Set Up the Database

Create a PostgreSQL database for Propercell.

Configure the database connection in the backend's local application configuration.

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd propercell-backend
```

Configure the following in your local `src/main/resources/application.properties`:

- Spring application configuration
- PostgreSQL database URL
- Database username and password
- JWT secret

Do not commit database credentials, JWT secrets, or other private configuration values to GitHub.

Start the backend:

**Windows PowerShell**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux / macOS**

```bash
./mvnw spring-boot:run
```

### 4. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd propercell-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## Current Status

Propercell is under active development.

The application includes the core foundations for inventory, warehouse operations, user management, procurement, goods receiving, and sales. Additional functionality and refinements are being developed as the system evolves.

## Project Goals

Propercell aims to provide a centralized and practical management solution for mobile phone and accessories retailers.

The project focuses on connecting purchasing, inventory, warehouse operations, and sales through a structured backend and an intuitive user interface.
