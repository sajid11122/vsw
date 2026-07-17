// DOM Elements
const uploadForm = document.getElementById('upload-form');
const bookFileInput = document.getElementById('book-file');
const fileLabel = document.getElementById('file-label');
const uploadIcon = document.getElementById('upload-icon');
const booksContainer = document.getElementById('books-container');
const bookCount = document.getElementById('book-count');

// Local Storage থেকে আগের আপলোড করা বইয়ের ডেটা নেওয়া
let library = JSON.parse(localStorage.getItem('pdf_library')) || [];

// ফাইল সিলেক্ট করলে ড্রপজোনের টেক্সট পরিবর্তন করা
bookFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        fileLabel.textContent = file.name;
        fileLabel.classList.remove('text-slate-400');
        fileLabel.classList.add('text-indigo-400');
        uploadIcon.classList.replace('text-slate-600', 'text-indigo-400');
    }
});

// ফর্ম সাবমিট (বই আপলোড) হ্যান্ডেল করা
uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const file = bookFileInput.files[0];

    if (!file) return alert("Please select a PDF file!");

    // PDF ফাইলকে Base64 স্ট্রিং-এ রূপান্তর (যাতে ব্রাউজারে সেভ রাখা যায়)
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = function () {
        const bookData = {
            id: Date.now(),
            title: title,
            author: author,
            fileName: file.name,
            fileData: reader.result // Base64 PDF Data
        };

        // লাইব্রেরিতে যোগ করা ও লোকাল স্টোরেজে সেভ করা
        library.push(bookData);
        localStorage.setItem('pdf_library', JSON.stringify(library));

        // ফর্ম রিসেট করা
        uploadForm.reset();
        fileLabel.textContent = "Drag & drop or browse";
        fileLabel.className = "text-sm text-slate-400 font-medium";
        uploadIcon.className = "fa-solid fa-file-pdf text-3xl text-slate-600 mb-3 transition-colors";

        // আপডেট হওয়া লিস্ট রেন্ডার করা
        renderBooks();
    };
});

// লাইব্রেরির বইগুলো স্ক্রিনে দেখানোর ফাংশন (Premium Design Cards)
function renderBooks() {
    booksContainer.innerHTML = '';
    bookCount.textContent = `${library.length} Book${library.length === 1 ? '' : 's'}`;

    if (library.length === 0) {
        booksContainer.innerHTML = `
            <div class="col-span-full border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                <i class="fa-solid fa-inbox text-4xl mb-3 block opacity-40"></i>
                No books available yet. Be the first to upload one!
            </div>
        `;
        return;
    }

    // লুপ চালিয়ে প্রতিটি বই কার্ড আকারে তৈরি করা
    library.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = "glass p-6 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition-all duration-300 group hover:-translate-y-1 bg-slate-900/20";
        
        bookCard.innerHTML = `
            <div>
                <div class="h-40 w-full bg-gradient-to-br from-slate-800 to-slate-950 rounded-xl mb-5 flex items-center justify-center border border-slate-800 group-hover:from-indigo-950/50 group-hover:to-slate-950 transition-colors relative overflow-hidden">
                    <i class="fa-solid fa-file-lines text-5xl text-slate-700 group-hover:text-indigo-500/50 transition-colors"></i>
                    <span class="absolute top-3 left-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">PDF</span>
                </div>
                <h4 class="font-semibold text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-1">${book.title}</h4>
                <p class="text-xs text-slate-400 mt-1 mb-6 flex items-center gap-1.5">
                    <i class="fa-regular fa-user text-[10px]"></i> By ${book.author}
                </p>
            </div>
            
            <div class="flex items-center gap-3">
                <a href="${book.fileData}" download="${book.fileName}" 
                   class="flex-1 bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-medium py-3 rounded-xl text-center transition-all flex items-center justify-center gap-2 border border-slate-700/50 hover:border-indigo-500">
                    <i class="fa-solid fa-arrow-down-long"></i> Download
                </a>
                <button onclick="deleteBook(${book.id})" 
                        class="bg-slate-950/40 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-900/50 text-slate-500 hover:text-rose-400 p-3 rounded-xl text-xs transition-colors"
                        title="Delete book">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        booksContainer.appendChild(bookCard);
    });
}

// বই ডিলিট করার ফাংশন
function deleteBook(id) {
    library = library.filter(book => book.id !== id);
    localStorage.setItem('pdf_library', JSON.stringify(library));
    renderBooks();
}

// প্রথমবার পেজ লোড হলে বইগুলো দেখানো
renderBooks();