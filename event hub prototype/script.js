document.addEventListener('DOMContentLoaded', () => {

    // --- State, Data, & Credentials --- //
    // Handles login state, admin mode toggle, event list, and credentials
    let isLoggedIn = false;
    let isAdminMode = false;
    const EVENT_STORAGE_KEY = 'eventhub_events';
    const ADMIN_USERNAME = 'admin';
    const ADMIN_PASSWORD = 'password';
    let events = [];

    // --- DOM Elements --- //
    // Cache references to all major UI elements
    const eventGrid = document.getElementById('event-grid');
    const loader = document.getElementById('loader');
    const emptyState = document.getElementById('empty-state');

    // Nav & Auth
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const authRequiredElements = document.querySelectorAll('.auth-required');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const adminToggle = document.getElementById('admin-toggle');

    // Filters
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');

    // Event Form
    const eventForm = document.getElementById('event-form');
    const formTitle = document.getElementById('form-title');
    const formSubtitle = document.getElementById('form-subtitle');
    const editingEventIdInput = document.getElementById('editing-event-id');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const formCancelBtn = document.getElementById('form-cancel-btn');

    // Modals
    const eventModal = document.getElementById('event-modal');
    const eventModalBody = document.getElementById('modal-body');
    const closeEventModalBtn = eventModal.querySelector('.close-button');

    // Login Modal
    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const closeLoginModalBtn = document.getElementById('close-login-modal');

    // --- Core Functions --- //

    // Load events from localStorage or initialize with sample data
    const loadEvents = () => {
        const storedEvents = localStorage.getItem(EVENT_STORAGE_KEY);
        if (storedEvents && JSON.parse(storedEvents).length > 0) {
            events = JSON.parse(storedEvents);
        } else {
            events = [
                { id: 1, title: "Summer Music Fest", date: "2024-08-15", location: "Central Park, New York", category: "Music", description: "An open-air music festival...", image: "https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=600", organizer: "Groove Masters Inc.", tags: ["concert", "indie", "outdoor"]},
                { id: 2, title: "Future of AI Conference", date: "2024-09-10", location: "Moscone Center, SF", category: "Tech", description: "Join industry leaders...", image: "https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=600", organizer: "TechForward", tags: ["ai", "networking", "innovation"]},
                { id: 3, title: "Downtown Art Walk", date: "2024-07-25", location: "Arts District, Los Angeles", category: "Art", description: "Explore dozens of galleries...", image: "https://images.pexels.com/photos/102127/pexels-photo-102127.jpeg?auto=compress&cs=tinysrgb&w=600", organizer: "LA Art Collective", tags: ["gallery", "community"]},
            ];
            saveEvents();
        }
    };

    // Save events to localStorage
    const saveEvents = () => { localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(events)); };

    // Update UI based on login/admin status
    const updateUI = () => {
        authRequiredElements.forEach(el => el.style.display = 'none');
        if (isLoggedIn) {
            loginBtn.style.display = 'none';
            logoutBtn.style.display = 'block';
            authRequiredElements.forEach(el => el.style.display = el.tagName === 'A' ? 'inline-block' : 'flex');
            adminToggle.checked = isAdminMode;
        } else {
            loginBtn.style.display = 'block';
            logoutBtn.style.display = 'none';
            isAdminMode = false;
            adminToggle.checked = false;
        }
        filterAndRender();
    };

    // Render events on the page
    const renderEvents = (eventsToRender) => {
        eventGrid.innerHTML = '';
        loader.style.display = 'none';
        emptyState.style.display = eventsToRender.length === 0 ? 'block' : 'none';
        eventsToRender.forEach(event => {
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.dataset.id = event.id;
            const adminActionsHTML = isAdminMode ? `<div class="card-admin-actions"><button class="admin-btn edit-btn"><i class="fas fa-pencil"></i> Edit</button><button class="admin-btn delete-btn"><i class="fas fa-trash"></i> Delete</button></div>` : '';
            eventCard.innerHTML = `<div class="card-image-container"><img src="${event.image || 'https://placehold.co/600x400?text=Event'}" alt="${event.title}" class="card-image"></div><div class="card-content"><span class="card-info">${new Date(event.date).toLocaleDateString()} • ${event.location}</span><h3>${event.title}</h3><p class="card-description">${event.description.substring(0, 80)}...</p>${adminActionsHTML}</div>`;
            eventGrid.appendChild(eventCard);
        });
    };

    // Filter events based on search input and category
    const filterAndRender = () => {
        loader.style.display = 'block';
        eventGrid.innerHTML = '';
        emptyState.style.display = 'none';
        setTimeout(() => {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            const filteredEvents = events.filter(event => {
                const searchCorpus = `${event.title} ${event.location} ${event.tags.join(' ')}`.toLowerCase();
                return searchCorpus.includes(searchTerm) && (category === 'all' || event.category === category);
            }).sort((a, b) => new Date(a.date) - new Date(b.date));
            renderEvents(filteredEvents);
        }, 300);
    };

    // Load an event's data into the form for editing
    const startEditing = (eventId) => {
        const event = events.find(e => e.id == eventId);
        if (!event) return;
        formTitle.textContent = 'Edit Event';
        formSubtitle.textContent = 'Update the details for this event.';
        editingEventIdInput.value = event.id;
        document.getElementById('event-title').value = event.title;
        document.getElementById('event-organizer').value = event.organizer;
        document.getElementById('event-date').value = event.date;
        document.getElementById('event-location').value = event.location;
        document.getElementById('event-category').value = event.category;
        document.getElementById('event-tags').value = event.tags.join(', ');
        document.getElementById('event-image').value = event.image;
        document.getElementById('event-description').value = event.description;
        formSubmitBtn.textContent = 'Update Event';
        formCancelBtn.style.display = 'inline-block';
        document.getElementById('create-event').scrollIntoView({ behavior: 'smooth' });
    };

    // Reset form to default state
    const resetForm = () => {
        formTitle.textContent = 'Create a New Event';
        formSubtitle.textContent = 'Fill out the form below to share your event.';
        eventForm.reset();
        editingEventIdInput.value = '';
        formSubmitBtn.textContent = 'Submit Event';
        formCancelBtn.style.display = 'none';
    };

    // Delete an event by ID
    const deleteEvent = (eventId) => {
        if (confirm('Are you sure you want to delete this event? This cannot be undone.')) {
            events = events.filter(e => e.id != eventId);
            saveEvents();
            filterAndRender();
        }
    };

    // Show detailed view of an event in a modal
    const openEventModal = (eventId) => {
        const event = events.find(e => e.id == eventId);
        if (!event) return;
        const tagsHTML = event.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
        eventModalBody.innerHTML = `<img src="${event.image || 'https://placehold.co/600x400?text=Event'}" alt="${event.title}"><h2>${event.title}</h2><p class="modal-organizer">by ${event.organizer}</p><p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p><p><strong>Location:</strong> ${event.location}</p><p>${event.description}</p><div class="modal-tags">${tagsHTML}</div>`;
        eventModal.style.display = 'block';
    };

    // Close any open modals
    const closeAllModals = () => {
        eventModal.style.display = 'none';
        loginModal.style.display = 'none';
    };

    // --- EVENT LISTENERS (Updated) ---

    // Open login modal
    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'block';
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        isLoggedIn = false;
        updateUI();
    });

    // Toggle admin mode
    adminToggle.addEventListener('change', () => {
        isAdminMode = adminToggle.checked;
        filterAndRender();
    });

    // Login form submission handler
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            isLoggedIn = true;
            updateUI();
            closeAllModals();
            loginForm.reset();
            loginError.style.display = 'none';
        } else {
            loginError.style.display = 'block';
        }
    });

    // Filter input event listeners
    searchInput.addEventListener('input', filterAndRender);
    categoryFilter.addEventListener('change', filterAndRender);

    // Form submit handler (create or update)
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editingId = editingEventIdInput.value;
        const eventData = {
            id: editingId ? parseInt(editingId) : Date.now(),
            title: document.getElementById('event-title').value,
            organizer: document.getElementById('event-organizer').value,
            date: document.getElementById('event-date').value,
            location: document.getElementById('event-location').value,
            category: document.getElementById('event-category').value,
            tags: document.getElementById('event-tags').value.split(',').map(tag => tag.trim()).filter(Boolean),
            description: document.getElementById('event-description').value,
            image: document.getElementById('event-image').value
        };
        if (editingId) {
            events[events.findIndex(e => e.id == editingId)] = eventData;
        } else {
            events.unshift(eventData);
        }
        saveEvents();
        resetForm();
        filterAndRender();
        document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
    });

    // Cancel edit button
    formCancelBtn.addEventListener('click', resetForm);

    // Card click handler (edit, delete, or view modal)
    eventGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.event-card');
        if (!card) return;
        const eventId = card.dataset.id;
        if (e.target.closest('.edit-btn')) {
            startEditing(eventId);
        } else if (e.target.closest('.delete-btn')) {
            deleteEvent(eventId);
        } else {
            openEventModal(eventId);
        }
    });

    // Close modals on button click or outside click
    closeEventModalBtn.addEventListener('click', closeAllModals);
    closeLoginModalBtn.addEventListener('click', closeAllModals);
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });

    // --- Initial Load --- //
    loadEvents();
    updateUI();
});
