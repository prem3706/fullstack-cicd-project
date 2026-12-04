# Full Stack CI/CD Pipeline -- AWS EC2 Deployment

A containerized full-stack application with an automated CI/CD pipeline.
Every push to the `main` branch triggers GitHub Actions to build
frontend and backend Docker images, publish them to Docker Hub, and
deploy the updated application to an AWS EC2 instance.

## Project Overview

This project demonstrates an end-to-end deployment workflow using React,
Node.js, MongoDB, Docker, Nginx, GitHub Actions, Docker Hub, and AWS
EC2.

### Architecture

``` text
Developer
   |
   | git push
   v
GitHub Repository
   |
   v
GitHub Actions
   |                         |
   | Build frontend image    | Build backend image
   +------------+------------+
                |
                v
          Docker Hub
                |
                | SSH / SCP deployment
                v
             AWS EC2
                |
           Nginx (Port 80)
             /       \
            /         \
       Frontend      Backend (/api)
                         |
                      MongoDB
```

## Technologies Used

  Component                 Technology
  ------------------------- ----------------------------
  Frontend                  React.js (Vite)
  Backend                   Node.js, Express.js
  Database                  MongoDB
  Containerization          Docker
  Container orchestration   Docker Compose
  Reverse proxy             Nginx
  CI/CD                     GitHub Actions
  Container registry        Docker Hub
  Cloud deployment          AWS EC2 (Ubuntu 24.04 LTS)

## Key Features

-   React frontend and Node.js/Express backend.
-   MongoDB service running in a Docker container.
-   Separate Docker images for frontend and backend.
-   Nginx reverse proxy routes `/` to the frontend and `/api` to the
    backend.
-   GitHub Actions builds and pushes images to Docker Hub.
-   Automated deployment to AWS EC2 over SSH.
-   MongoDB data persistence using a Docker named volume.
-   Application updates automatically after a push to the `main` branch.

## Repository Structure

``` text
fullstack-cicd-project/
├── frontend/
│   ├── Dockerfile
│   └── src/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── nginx/
│   └── default.conf
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── docker-compose.yml
└── README.md
```

## Application Routes

  Route    Purpose
  -------- ---------------------
  `/`      React frontend
  `/api`   Node.js backend API

When deployed, the application is accessed through the EC2 public IP:

-   Frontend: `http://<EC2_PUBLIC_IP>`
-   Backend API: `http://<EC2_PUBLIC_IP>/api`

The sample API endpoint returns:

``` json
{
  "message": "Backend Running Successfully"
}
```

## Run Locally with Docker Compose

### Prerequisites

-   Git
-   Node.js and npm (for local development)
-   Docker Desktop or Docker Engine with the Docker Compose plugin

### 1. Clone the repository

``` bash
git clone https://github.com/YOUR_GITHUB_USERNAME/fullstack-cicd-project.git
cd fullstack-cicd-project
```

### 2. Configure the local Docker Compose file

Use the local build-based Compose configuration for local testing.
Ensure the backend service has the MongoDB connection string:

``` yaml
environment:
  MONGO_URL: mongodb://mongodb:27017/studentdb
```

The local Compose configuration should build the frontend and backend
from their Dockerfiles and include the `mongodb` and `nginx` services.

### 3. Build and start the application

``` bash
docker compose build
docker compose up -d
```

### 4. Open the application

-   Frontend: `http://localhost`
-   Backend: `http://localhost/api`

### 5. Stop the application

``` bash
docker compose down
```

## AWS EC2 Deployment

The deployment target in this project is an Ubuntu 24.04 LTS EC2
instance.

### EC2 security group

Allow inbound traffic for:

  Port   Purpose                    Recommended source
  ------ -------------------------- --------------------------------------
  22     SSH administration         Your trusted IP
  80     HTTP application traffic   `0.0.0.0/0` if the website is public

Do not expose the MongoDB port publicly. The database is intended to be
accessible only within the Docker Compose network.

### One-time EC2 setup

Connect to the EC2 instance:

``` bash
ssh -i your-key.pem ubuntu@EC2_PUBLIC_IP
```

Install Docker, the Compose plugin, and Git:

``` bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
sudo systemctl enable --now docker
sudo usermod -aG docker ubuntu
```

Log out and reconnect so the Docker group membership takes effect.
Verify:

``` bash
docker --version
docker compose version
```

## GitHub Actions CI/CD Configuration

The workflow is stored at:

``` text
.github/workflows/ci-cd.yml
```

It runs when code is pushed to the `main` branch.

### Pipeline stages

1.  Checks out the repository.
2.  Logs in to Docker Hub.
3.  Builds the frontend Docker image.
4.  Pushes the frontend image to Docker Hub.
5.  Builds the backend Docker image.
6.  Pushes the backend image to Docker Hub.
7.  Copies the deployment Compose file and Nginx configuration to EC2.
8.  Connects to EC2 over SSH.
9.  Pulls the latest frontend and backend images.
10. Restarts the application using Docker Compose.

### Required GitHub Actions secrets

Add these under **GitHub repository → Settings → Secrets and variables →
Actions**:

  Secret name         Description
  ------------------- -------------------------------------------------
  `DOCKER_USERNAME`   Docker Hub username
  `DOCKER_PASSWORD`   Docker Hub access token
  `AWS_HOST`          EC2 public IP address
  `AWS_USERNAME`      EC2 SSH username, usually `ubuntu`
  `AWS_PRIVATE_KEY`   Private key contents for the EC2 SSH connection

Never commit passwords, access tokens, or private SSH keys to the
repository. Use GitHub Actions secrets.

### Docker Hub repositories

Create two Docker Hub repositories and update the image names in the
deployment Compose file and workflow:

-   `YOUR_DOCKERHUB_USERNAME/frontend`
-   `YOUR_DOCKERHUB_USERNAME/backend`

Replace the placeholders with your Docker Hub username.

## Deployment Verification

After the workflow completes, open:

``` text
http://EC2_PUBLIC_IP
http://EC2_PUBLIC_IP/api
```

To verify running containers on EC2:

``` bash
docker ps
```

To test automatic deployment, make a small frontend or backend change
and push it to `main`. GitHub Actions should build and publish the new
images and deploy them to EC2.

## Important Notes

-   Keep the local build-based Compose configuration separate from the
    EC2 image-based deployment configuration, or manage them with
    separate Compose files.
-   Ensure the deployment Compose file uses the correct Docker Hub image
    names.
-   Configure `MONGO_URL` for the backend in both local and deployment
    environments.
-   The MongoDB named volume preserves database files when containers
    are recreated. Removing the volume deletes that stored data.
-   The workflow uses third-party GitHub Actions. Review and pin action
    versions to trusted commit SHAs for stronger supply-chain security.
-   Use HTTPS and a valid TLS certificate before handling real user data
    in production.

## Author

**Your Name**

-   GitHub: https://github.com/YOUR_GITHUB_USERNAME

------------------------------------------------------------------------

*This repository documents a learning and portfolio project
demonstrating full-stack containerization and automated deployment to
AWS EC2.*
