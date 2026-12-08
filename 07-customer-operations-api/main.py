
import os

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr, Field

load_dotenv()

app = FastAPI(title="Customer Operations API")


class CustomerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=30)
    company: str | None = Field(default=None, max_length=150)


class CustomerUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=30)
    company: str | None = Field(default=None, max_length=150)


def get_db_connection():
    return psycopg.connect(
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
    )


@app.get("/")
def home():
    return {"message": "Customer Operations API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/health/database")
def database_health_check():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT current_database()")
                database = cur.fetchone()[0]

        return {"status": "connected", "database": database}

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )


@app.get("/customers")
def get_customers():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT customer_id, full_name, email,
                           phone, company, created_at
                    FROM customers
                    ORDER BY customer_id
                    """
                )

                results = cur.fetchall()

        return [
            {
                "customer_id": row[0],
                "full_name": row[1],
                "email": row[2],
                "phone": row[3],
                "company": row[4],
                "created_at": row[5],
            }
            for row in results
        ]

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve customers",
        )


@app.get("/customers/{customer_id}")
def get_customer(customer_id: int):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT customer_id, full_name, email,
                           phone, company, created_at
                    FROM customers
                    WHERE customer_id = %s
                    """,
                    (customer_id,),
                )

                result = cur.fetchone()

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found",
            )

        return {
            "customer_id": result[0],
            "full_name": result[1],
            "email": result[2],
            "phone": result[3],
            "company": result[4],
            "created_at": result[5],
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve customer",
        )


@app.put("/customers/{customer_id}")
def update_customer(customer_id: int, customer: CustomerUpdate):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    UPDATE customers
                    SET full_name = %s,
                        email = %s,
                        phone = %s,
                        company = %s
                    WHERE customer_id = %s
                    RETURNING customer_id, full_name, email,
                              phone, company, created_at
                    """,
                    (
                        customer.full_name,
                        str(customer.email) if customer.email else None,
                        customer.phone,
                        customer.company,
                        customer_id,
                    ),
                )

                result = cur.fetchone()

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found",
            )

        return {
            "customer_id": result[0],
            "full_name": result[1],
            "email": result[2],
            "phone": result[3],
            "company": result[4],
            "created_at": result[5],
        }

    except HTTPException:
        raise
    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="A customer with this email already exists",
        )
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to update customer",
        )


@app.delete("/customers/{customer_id}")
def delete_customer(customer_id: int):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    DELETE FROM customers
                    WHERE customer_id = %s
                    RETURNING customer_id
                    """,
                    (customer_id,),
                )

                result = cur.fetchone()

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found",
            )

        return {
            "message": "Customer deleted successfully",
            "customer_id": result[0],
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete customer",
        )


@app.post("/customers", status_code=201)
def create_customer(customer: CustomerCreate):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO customers
                    (full_name, email, phone, company)
                    VALUES (%s, %s, %s, %s)
                    RETURNING customer_id, full_name, email,
                              phone, company, created_at
                    """,
                    (
                        customer.full_name,
                        str(customer.email) if customer.email else None,
                        customer.phone,
                        customer.company,
                    ),
                )

                result = cur.fetchone()

        return {
            "customer_id": result[0],
            "full_name": result[1],
            "email": result[2],
            "phone": result[3],
            "company": result[4],
            "created_at": result[5],
        }

    except psycopg.errors.UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="A customer with this email already exists",
        )
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to create customer",
        )
