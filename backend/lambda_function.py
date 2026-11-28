
import json
import os
import boto3
from botocore.exceptions import ClientError

# --------------------------------------------------
# AWS CONFIGURATION
# --------------------------------------------------

REGION = os.environ.get("AWS_REGION", "us-east-1")
TABLE_NAME = os.environ.get("TABLE_NAME", "Books")
BUCKET_NAME = os.environ.get(
    "BUCKET_NAME",
    "local-library-ebook-2026-jkl"
)

URL_EXPIRATION = 3600  # Presigned URLs valid for 1 hour

dynamodb = boto3.resource("dynamodb", region_name=REGION)
s3 = boto3.client("s3", region_name=REGION)
books_table = dynamodb.Table(TABLE_NAME)


# --------------------------------------------------
# RESPONSE HELPER
# --------------------------------------------------

def make_response(status_code, data):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET,OPTIONS"
        },
        "body": json.dumps(data)
    }


# --------------------------------------------------
# S3 PRESIGNED URL HELPERS
# --------------------------------------------------

def generate_presigned_url(file_key):
    if not file_key:
        return None

    return s3.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": file_key
        },
        ExpiresIn=URL_EXPIRATION
    )


def add_cover_url(book):
    book["coverUrl"] = generate_presigned_url(
        book.get("coverKey")
    )
    return book


# --------------------------------------------------
# GET ALL BOOKS
# --------------------------------------------------

def get_all_books():
    books = []
    response = books_table.scan()

    books.extend(response.get("Items", []))

    while "LastEvaluatedKey" in response:
        response = books_table.scan(
            ExclusiveStartKey=response["LastEvaluatedKey"]
        )
        books.extend(response.get("Items", []))

    return books


# --------------------------------------------------
# BROWSE BOOKS
# --------------------------------------------------

def browse_books():
    books = get_all_books()

    books = [
        add_cover_url(book)
        for book in books
    ]

    books.sort(
        key=lambda book: book.get("title", "").lower()
    )

    return make_response(200, {
        "success": True,
        "count": len(books),
        "books": books
    })


# --------------------------------------------------
# SEARCH BOOKS
# --------------------------------------------------

def search_books(query):
    if not query:
        return make_response(400, {
            "success": False,
            "message": "Please provide a search query."
        })

    query = query.lower()
    books = get_all_books()

    results = []

    for book in books:
        searchable_text = " ".join([
            str(book.get("title", "")),
            str(book.get("author", "")),
            str(book.get("genre", "")),
            str(book.get("description", ""))
        ]).lower()

        if query in searchable_text:
            results.append(add_cover_url(book))

    return make_response(200, {
        "success": True,
        "count": len(results),
        "books": results
    })


# --------------------------------------------------
# GET BOOK DETAILS
# --------------------------------------------------

def get_book_details(book_id):
    if not book_id:
        return make_response(400, {
            "success": False,
            "message": "bookId is required."
        })

    response = books_table.get_item(
        Key={"bookId": book_id}
    )

    book = response.get("Item")

    if not book:
        return make_response(404, {
            "success": False,
            "message": "Book not found."
        })

    add_cover_url(book)

    return make_response(200, {
        "success": True,
        "book": book
    })


# --------------------------------------------------
# READ BOOK
# --------------------------------------------------

def read_book(book_id):
    if not book_id:
        return make_response(400, {
            "success": False,
            "message": "bookId is required."
        })

    response = books_table.get_item(
        Key={"bookId": book_id}
    )

    book = response.get("Item")

    if not book:
        return make_response(404, {
            "success": False,
            "message": "Book not found."
        })

    file_key = book.get("fileKey")

    if not file_key:
        return make_response(404, {
            "success": False,
            "message": "PDF file key is missing."
        })

    pdf_url = generate_presigned_url(file_key)

    return make_response(200, {
        "success": True,
        "title": book.get("title", "Untitled"),
        "url": pdf_url,
        "pdfUrl": pdf_url,
        "fileUrl": pdf_url,
        "readUrl": pdf_url
    })


# --------------------------------------------------
# AWS LAMBDA ENTRY POINT
# --------------------------------------------------

def lambda_handler(event, context):

    # Handle browser preflight requests
    if event.get("requestContext", {}).get(
        "http", {}
    ).get("method") == "OPTIONS":
        return make_response(200, {
            "success": True,
            "message": "CORS preflight request accepted."
        })

    params = event.get("queryStringParameters") or {}

    action = params.get("action", "browse").lower()
    book_id = params.get("bookId")
    query = params.get("q", "")

    try:
        if action == "browse":
            return browse_books()

        elif action == "search":
            return search_books(query)

        elif action == "details":
            return get_book_details(book_id)

        elif action == "read":
            return read_book(book_id)

        else:
            return make_response(400, {
                "success": False,
                "message": "Invalid action.",
                "supportedActions": [
                    "browse",
                    "search",
                    "details",
                    "read"
                ]
            })

    except ClientError as error:
        print("AWS service error:", str(error))

        return make_response(500, {
            "success": False,
            "message": "An AWS service error occurred."
        })

    except Exception as error:
        print("Unexpected error:", str(error))

        return make_response(500, {
            "success": False,
            "message": "An unexpected server error occurred."
        })