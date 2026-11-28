# 📚 Local Library – Cloud-Based Digital E-Book Library

A cloud-based digital library that allows users to browse, search, explore book details, and read digital books through a simple web interface.

The project uses **Amazon Web Services (AWS)** to manage book metadata, store PDF files and cover images, and process frontend requests through a serverless backend.

## ✨ Features

- **Browse Books:** Explore the available collection of digital books.
- **Search Books:** Search the collection using book-related information.
- **Category Filtering:** Filter books by categories such as Programming, Computer Science, Data Science and Poetry.
- **Book Details:** View a selected book's title, author, category and description.
- **Read E-Books:** Open PDF books directly in the browser.
- **Secure File Access:** Use temporary S3 pre-signed URLs instead of making the entire storage bucket public.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| API Management | Amazon API Gateway (HTTP API) |
| Backend | AWS Lambda (Python) |
| Database | Amazon DynamoDB |
| File Storage | Amazon S3 |
| Cloud Platform | Amazon Web Services |

## 🏗️ System Architecture

```text
                  USER
                    |
                    v
          FRONTEND (HTML, CSS, JS)
                    |
              HTTPS Request
                    |
                    v
             AMAZON API GATEWAY
                    |
             Invokes Lambda
                    |
                    v
              AWS LAMBDA
             (Python Backend)
                    |
             +------+------+
             |             |
             v             v
        DYNAMODB        AMAZON S3
      Book Metadata   PDFs and Covers
             |             |
             +------+------+
                    |
                    v
           PRE-SIGNED S3 URL
                    |
                    v
             BROWSER OPENS PDF
```

## ⚙️ How the Project Works

### 1. Frontend

The frontend provides the interface through which users browse books, search for titles, view book details and read PDFs.

It sends HTTP requests to the API Gateway using JavaScript's `fetch()` function.

### 2. Amazon API Gateway

API Gateway acts as the communication layer between the frontend and the backend.

It receives HTTP GET requests and invokes the connected Lambda function.

The application uses query parameters to identify the requested operation.

Examples:

- `?action=browse`
- `?action=search&q=python`
- `?action=details&bookId=B007`
- `?action=read&bookId=B007`

### 3. AWS Lambda

AWS Lambda contains the backend logic written in Python.

It processes incoming requests and communicates with DynamoDB and S3 using the AWS SDK for Python (Boto3).

Depending on the requested action, Lambda retrieves book information or generates a temporary pre-signed URL for a file.

### 4. Amazon DynamoDB

DynamoDB stores book metadata, including:

- Book ID
- Title
- Author
- Genre
- Description
- PDF file key
- Cover image key

It allows the backend to retrieve the information required to display each book.

### 5. Amazon S3

Amazon S3 stores the actual digital assets:

- Book PDF files
- Book cover images

The Lambda function generates pre-signed URLs to provide temporary access to the stored files.

## 🔄 Application Workflow

**Browse Books**

1. User opens the library website.
2. JavaScript sends a browse request to API Gateway.
3. API Gateway invokes Lambda.
4. Lambda retrieves book metadata from DynamoDB.
5. Lambda generates temporary cover-image URLs from S3.
6. The frontend displays the books.

**Search and View Details**

1. User enters a search query or selects a book.
2. JavaScript sends the relevant query parameters to API Gateway.
3. Lambda processes the request and retrieves matching book information.
4. The frontend displays the search results or selected book details.

**Read an E-Book**

1. User clicks the Read E-Book button.
2. The frontend sends the selected book ID to API Gateway.
3. Lambda retrieves the corresponding S3 file key from DynamoDB.
4. Lambda generates a temporary pre-signed S3 URL.
5. The browser opens the PDF using that URL.

## 🔐 Security Considerations

- AWS credentials are not embedded in frontend JavaScript.
- The S3 bucket does not need to be publicly accessible for this workflow.
- Pre-signed URLs provide temporary access to stored objects.
- Lambda accesses AWS resources through its assigned IAM execution role.
- API Gateway CORS settings should allow requests from the intended frontend origin.

## 📁 Project Structure

```text
local-library-aws/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── details.html
│
├── backend/
│   └── lambda_function.py
│
├── screenshots/
│
├── README.md
├── .gitignore
└── LICENSE
```

*The backend directory is included when the Lambda source code is available in the project repository.*

## 🚀 Running the Frontend Locally

### Prerequisites

- Visual Studio Code
- Live Server extension
- A configured AWS backend and API Gateway endpoint

### Steps

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Configure the API Gateway endpoint in the frontend JavaScript files.
4. Make sure the AWS backend is deployed and its resources are configured.
5. Open `frontend/index.html`.
6. Right-click and select **Open with Live Server**.

The website will open in your browser.

**Note:** The frontend requires a working backend API to load books and perform search, details and reading operations.

## ☁️ AWS Deployment Requirements

To deploy your own backend, configure the following AWS resources in your AWS account:

1. Create an S3 bucket and upload permitted PDF files and cover images.
2. Create a DynamoDB table named `Books`, using `bookId` as the partition key.
3. Add the book metadata and corresponding S3 object keys.
4. Create an AWS Lambda function using the backend Python code.
5. Configure its IAM execution role with the required S3 and DynamoDB permissions.
6. Create an API Gateway HTTP API and connect it to the Lambda function.
7. Configure the required routes, stage and CORS settings.
8. Update the API Gateway endpoint in the frontend.

AWS resource names, permissions and region may be adjusted for your own deployment.

## 📸 Screenshots

Add your project screenshots to the `screenshots/` folder and display them here.

### Homepage

![Local Library Homepage](screenshots/homepage.png)

### Book Details

![Book Details Page](screenshots/book-details.png)

### E-Book Reader

![E-Book Reader](screenshots/book-reader.png)

## 🎯 Project Objective

The objective of this project is to demonstrate how cloud services can be integrated to build a simple, scalable and serverless digital library application.

It demonstrates frontend-to-cloud communication, serverless backend processing, NoSQL database operations, object storage and secure temporary file access.

## 👩‍💻 Contributors

- Khyati Keswani
- Jeegnasa Makwana
- Leena Chavan

## 📌 Project Status

Academic Cloud Computing project.

**Deployment note:** The AWS resources used for the original demonstration have been deleted after project completion. The repository contains the project source code and documentation; a working deployment requires setting up the AWS resources again.

---

**Built with ❤️ using HTML, CSS, JavaScript and AWS.**
