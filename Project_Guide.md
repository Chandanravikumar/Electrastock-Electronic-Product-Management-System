# ElectraStock – Electronic Product Management System

## Project Overview
ElectraStock is a full-stack web application designed for managing electronic product inventory. It features a robust **Spring Boot** backend and a modern, responsive **Vanilla JavaScript** frontend. The system includes user authentication (Registration/Login) and full CRUD (Create, Read, Update, Delete) operations for products.

---

## Technical Stack
- **Backend**: Java, Spring Boot, Spring Data JPA, Spring Security, MySQL.
- **Frontend**: HTML5, CSS3 (Modern UI), Vanilla JavaScript, Fetch API.
- **Security**: BCrypt password encoding, Route protection.

---

## How to Run the Project

### 1. Prerequisites
- **Java 17** or higher installed.
- **MySQL Server** running.
- **Maven** (optional, wrapper is included).

### 2. Backend Setup
1.  Open `src/main/resources/application.properties`.
2.  Update the database credentials:
    ```properties
    spring.datasource.url=jdbc:mysql://localhost:3306/product_api?createDatabaseIfNotExist=true
    spring.datasource.username=YOUR_USERNAME
    spring.datasource.password=YOUR_PASSWORD
    ```
3.  Open a terminal in the `product_api` folder.
4.  Run the application using the Maven wrapper:
    ```bash
    ./mvnw spring-boot:run
    ```
    *(On Windows, use `.\mvnw.cmd spring-boot:run`)*

### 3. Frontend Setup
- Simply open the following file in any modern web browser:
  `product_api/src/main/resources/static/login.html`

---

## How to Perform Operations

### A. Frontend (User Interface)
1.  **Register**: Go to `register.html`, create an account.
2.  **Login**: Use your credentials at `login.html`. You will be redirected to the dashboard.
3.  **Add Product**: Fill the "Add New Product" form and click "Add Product".
4.  **Edit Product**: Click "Edit" on any product row, modify the fields, and click "Update".
5.  **Delete Product**: Click the "Delete" icon on any product row.
6.  **Logout**: click the "Logout" button in the header.

### B. Backend (Postman / API)
All URLs start with `http://localhost:8088`.

| Operation | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Register** | POST | `/api/users/register` | Register with JSON body (username, email, password) |
| **Login** | POST | `/api/users/login` | Login with JSON body (email, password) |
| **Get All Products** | GET | `/api/products` | Fetch all products |
| **Add Product** | POST | `/api/products` | Add a product via JSON body |
| **Delete Product** | DELETE | `/api/products/{id}` | Delete product by its ID |
| **Delete User** | DELETE | `/api/users/{id}` | Permanently delete a user account |

---

## Project Structure
- `src/main/java`: Backend source code (Controllers, Services, Entities).
- `src/main/resources/static`: Frontend assets (HTML, CSS, JS).
- `pom.xml`: Project dependencies and configuration.
