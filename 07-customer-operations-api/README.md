# Project 07: Customer Operations API

A REST API for managing customer records with Python, FastAPI and PostgreSQL.

## Overview

This project provides the backend foundation for a customer operations system. It exposes endpoints for creating, retrieving, updating and deleting customer records stored in PostgreSQL.

## Technology Stack

- Python
- FastAPI
- PostgreSQL
- Psycopg 3
- Pydantic
- Uvicorn
- python-dotenv

## Features

- PostgreSQL connection and database health check
- Create, retrieve, update and delete customer records
- Request validation with Pydantic
- Email validation
- Duplicate email detection
- Appropriate HTTP responses, including not-found and conflict responses
- Interactive API documentation through Swagger UI

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API status |
| GET | `/health` | Application health check |
| GET | `/health/database` | Database connection check |
| POST | `/customers` | Create a customer |
| GET | `/customers` | Retrieve all customers |
| GET | `/customers/{customer_id}` | Retrieve one customer |
| PUT | `/customers/{customer_id}` | Update a customer |
| DELETE | `/customers/{customer_id}` | Delete a customer |

## Local Setup

### Prerequisites

- Python 3
- PostgreSQL
- pip

### 1. Clone the repository

```bash
git clone https://github.com/olufemi-builds/ai-automation-portfolio.git
cd ai-automation-portfolio/07-customer-operations-api
```

### 2. Create and activate a virtual environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Create the PostgreSQL database

Create a database named `customer_operations` in PostgreSQL.

Connect to that database and run the following SQL to create the customers table:

```sql
CREATE TABLE customers (
    customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(30),
    company VARCHAR(150),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Configure environment variables

Copy `.env.example` to a new file named `.env`:

```bash
cp .env.example .env
```

Update the `.env` file with your local PostgreSQL connection details:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=customer_operations
DB_USER=postgres
DB_PASSWORD=your_database_password
```

Replace the placeholder password with your local PostgreSQL password.

**Security:** Do not commit your real `.env` file or database password. The `.gitignore` file excludes local secrets and the virtual environment.

### 6. Start the API

```bash
uvicorn main:app --reload
```

### 7. Open the interactive documentation

With the local server running, visit:

[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

Use Swagger UI to explore and test the API endpoints.

## Verification

The API was tested locally using Swagger UI. Tests covered:

- Successful PostgreSQL connectivity
- Customer creation
- Duplicate email rejection
- Retrieving all customers and an individual customer
- Updating customer details
- Deleting a customer
- Not-found responses for unknown or deleted customer IDs

## Project Status and Scope

The backend CRUD operations and PostgreSQL connection have been tested locally.

This is a development project; it is not currently deployed as a production service. It does not yet include authentication, live AI functionality, WhatsApp integration or email integration.

## Planned Improvements

- Connect the API to Project 06, the Customer Enquiry CRM interface
- Add enquiry and customer activity records
- Introduce workflow automation
- Explore AI-assisted enquiry classification and response suggestions
- Add authentication and authorization
