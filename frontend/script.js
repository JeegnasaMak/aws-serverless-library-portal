
/* =========================================================
   LOCAL LIBRARY COMPLETE FRONTEND JAVASCRIPT
========================================================= */

/* =========================================================
   AWS API GATEWAY URL
========================================================= */
const API_BASE =
  "YOUR_API_URL";

/* =========================================================
   GLOBAL VARIABLES
========================================================= */
let allBooks = [];
let currentCategory = "All";

/* =========================================================
   LOAD ALL BOOKS
========================================================= */
async function loadBooks() {
  const bookGrid = document.getElementById("bookGrid");

  if (!bookGrid) {
    console.error("ERROR: bookGrid element was not found.");
    return;
  }

  bookGrid.innerHTML = `
    <div class="loading">
      <div class="loading-spinner"></div>
      <p>Loading books...</p>
    </div>
  `;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    console.log("Connecting to Local Library API...");

    const response = await fetch(
      `${API_BASE}?action=browse`,
      {
        method: "GET",
        signal: controller.signal,
        cache: "no-store"
      }
    );

    console.log("API HTTP Status:", response.status);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();
    console.log("API Response:", data);

    if (!data.success) {
      throw new Error(data.message || "AWS API returned an error.");
    }

    if (!Array.isArray(data.books)) {
      throw new Error("Invalid book data received from AWS.");
    }

    allBooks = data.books;

    console.log(`Successfully loaded ${allBooks.length} books.`);

    displayBooks(allBooks);

  } catch (error) {
    console.error("ERROR loading books:", error);

    let errorMessage = "Unable to load the library.";

    if (error.name === "AbortError") {
      errorMessage = "The library took too long to respond.";
    }

    bookGrid.innerHTML = `
      <div class="no-results">
        <h3>${errorMessage}</h3>
        <p>Please check your connection and try again.</p>
        <button
          class="details-btn"
          onclick="loadBooks()"
          style="max-width: 180px; margin: 18px auto 0;"
        >
          🔄 Try Again
        </button>
      </div>
    `;

  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================================
   DISPLAY BOOKS
========================================================= */
function displayBooks(books) {
  const bookGrid = document.getElementById("bookGrid");

  if (!bookGrid) return;

  if (!books || books.length === 0) {
    bookGrid.innerHTML = `
      <div class="no-results">
        <h3>No Books Found</h3>
        <p>Try another search or category.</p>
      </div>
    `;
    return;
  }

  bookGrid.innerHTML = books
    .map((book) => {
      const coverUrl = book.coverUrl || "";

      return `
        <div class="book-card"
             onclick="viewDetails('${escapeHTML(book.bookId)}')">

          <div class="book-cover">
            ${
              coverUrl
                ? `<img
                     src="${escapeHTML(coverUrl)}"
                     alt="${escapeHTML(book.title || "Book Cover")}"
                     loading="lazy"
                     onerror="showCoverError(this)"
                   >`
                : `<div class="cover-placeholder">📚</div>`
            }
          </div>

          <div class="book-info">
            <span class="book-genre">
              ${escapeHTML(book.genre || "General")}
            </span>

            <h3>${escapeHTML(book.title || "Untitled")}</h3>

            <p class="book-author">
              ${escapeHTML(book.author || "Unknown Author")}
            </p>

            <button
              class="details-btn"
              onclick="event.stopPropagation(); viewDetails('${escapeHTML(book.bookId)}');"
            >
              View Details
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

/* =========================================================
   VIEW BOOK DETAILS
========================================================= */
async function viewDetails(bookId) {
  try {
    console.log("Opening book:", bookId);

    const response = await fetch(
      `${API_BASE}?action=details&bookId=${encodeURIComponent(bookId)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();

    console.log("Details API Response:", data);

    if (!data.success || !data.book) {
      throw new Error(data.message || "Book details were not found.");
    }

    localStorage.setItem("selectedBook", JSON.stringify(data.book));

    window.location.href = "details.html";

  } catch (error) {
    console.error("Error opening book:", error);
    alert("Unable to open this book. Please try again.");
  }
}

/* =========================================================
   SEARCH BOOKS
========================================================= */
async function searchBooks() {
  const searchInput = document.getElementById("searchInput");

  if (!searchInput) return;

  const query = searchInput.value.trim();

  if (!query) {
    currentCategory = "All";
    displayBooks(allBooks);
    return;
  }

  try {
    console.log("Searching for:", query);

    const response = await fetch(
      `${API_BASE}?action=search&q=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();

    console.log("Search response:", data);

    if (!data.success) {
      throw new Error(data.message || "Search failed.");
    }

    displayBooks(data.books || []);

  } catch (error) {
    console.error("Search error:", error);
    alert("Unable to perform search.");
  }
}

/* =========================================================
   FILTER BY CATEGORY
========================================================= */
function filterCategory(category) {
  currentCategory = category;

  document.querySelectorAll(".category-btn").forEach((button) => {
    button.classList.remove("active");

    if (
      button.textContent.trim().toLowerCase() ===
      category.toLowerCase()
    ) {
      button.classList.add("active");
    }
  });

  if (category === "All") {
    displayBooks(allBooks);
    return;
  }

  const filteredBooks = allBooks.filter((book) => {
    const genre = (book.genre || "").toLowerCase();
    const title = (book.title || "").toLowerCase();
    const author = (book.author || "").toLowerCase();
    const searchCategory = category.toLowerCase();

    return (
      genre.includes(searchCategory) ||
      title.includes(searchCategory) ||
      author.includes(searchCategory)
    );
  });

  displayBooks(filteredBooks);
}

/* =========================================================
   COVER ERROR
========================================================= */
function showCoverError(image) {
  image.style.display = "none";

  const parent = image.parentElement;

  if (parent) {
    parent.innerHTML = `<div class="cover-error">📚</div>`;
  }
}

/* =========================================================
   ESCAPE HTML
========================================================= */
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

/* =========================================================
   ENTER KEY FOR SEARCH
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");

  if (searchInput) {
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        searchBooks();
      }
    });
  }

  loadBooks();
});