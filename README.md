# Company Directory
Company Directory Database full-stack, responsive web application. Allows the admin to create, read, update and delete employees. Employeees themselves can create their account, edit only their own details, and delete only their own account. 

### App in action
 
[View the live demo here](http://18.133.123.200:55173/)


## Company User View

![Company User](https://github.com/user-attachments/assets/b4d948ff-f318-4c41-9113-7d085fc69710)


## Company Admin View

![Company Admin](https://github.com/user-attachments/assets/8015c3c8-3fbc-46f0-b52f-dff439a6a7c6)
# Tech Stack

## Frontend
- React
- TypeScript
- Bootstrap CSS

## Backend
- Spring Boot (Java)

## Deployment
- Docker
- AWS EC2
- AWS S3 (for storage of employee images)

## Run Locally with Docker

### 1. Clone this repo

### 2. Create your local env file
```bash
cp .env.example .env
```

### 3. Start the docker container
```bash
docker compose up --build -d
```

### 4. Open the app
- Frontend: `http://localhost:5173`


 
 
