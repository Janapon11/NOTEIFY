

// Utility function: getCurrentUser
function getCurrentUser() {
	try {
		var raw = localStorage.getItem('currentUser');
		return raw ? JSON.parse(raw) : null;
	} catch (e) { return null; }
}

// Site scripts
document.addEventListener('DOMContentLoaded', function () {
	// Header button navigation and dynamic login/register/profile
	const header = document.querySelector('.header-buttons');
	const profileArrow = document.getElementById('profileArrow');
	const profileBtn = document.getElementById('profileBtn');
	const profileDropdown = document.getElementById('profileDropdown');
	function updateHeaderButtons() {
		var user = getCurrentUser();
		if (header) {
			var loginBtn = header.querySelector('button[data-href="login.html"]');
			var registerBtn = header.querySelector('button[data-href="register.html"]');
			if (user && user.id) {
				if (loginBtn) loginBtn.style.display = 'none';
				if (registerBtn) registerBtn.style.display = 'none';
				if (profileArrow) profileArrow.style.display = 'inline-block';
				if (profileBtn) profileBtn.style.display = 'inline-flex';
			} else {
				if (loginBtn) loginBtn.style.display = '';
				if (registerBtn) registerBtn.style.display = '';
				if (profileArrow) profileArrow.style.display = 'none';
				if (profileBtn) profileBtn.style.display = 'inline-flex';
			}
		}
	}
	updateHeaderButtons();
	if (header) {
		header.addEventListener('click', function (e) {
			const btn = e.target.closest('button[data-href]');
			if (!btn) return;
			const href = btn.getAttribute('data-href');
			if (href) window.location.href = href;
		});
		header.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' && e.target.matches('button[data-href]')) {
				const href = e.target.getAttribute('data-href');
				if (href) window.location.href = href;
			}
		});
	}
	// Dropdown open/close on click
	if (profileBtn && profileDropdown) {
		let dropdownOpen = false;
		profileBtn.addEventListener('click', function (e) {
			e.stopPropagation();
			dropdownOpen = !dropdownOpen;
			profileDropdown.style.display = dropdownOpen ? 'flex' : 'none';
			profileBtn.setAttribute('aria-expanded', dropdownOpen ? 'true' : 'false');
		});
		document.addEventListener('click', function (e) {
			if (dropdownOpen && !profileDropdown.contains(e.target) && !profileBtn.contains(e.target)) {
				dropdownOpen = false;
				profileDropdown.style.display = 'none';
				profileBtn.setAttribute('aria-expanded', 'false');
			}
		});
	}

	// Login form behaviors
	document.querySelectorAll('.toggle-pass').forEach(function (btn) {
		btn.addEventListener('click', function () {
			const input = this.parentElement.querySelector('input');
			if (!input) return;
			const isPwd = input.type === 'password';
			input.type = isPwd ? 'text' : 'password';
			this.setAttribute('aria-pressed', String(isPwd));
			this.textContent = isPwd ? 'hide' : 'see';
		});
	});

	const loginForm = document.getElementById('loginForm');
	if (loginForm) {
		loginForm.addEventListener('submit', function (e) {
			e.preventDefault();
			const username = document.getElementById('username').value.trim();
			const password = document.getElementById('password').value.trim();
			if (!username || !password) {
				showLoginError('Please enter username and password');
				return;
			}

			fetch('login.php', {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: 'username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password)
			}).then(function (res) {
				return res.json().catch(function () { return { success: false }; });
			}).then(function (data) {
				if (data && data.success && data.user) {
					localStorage.setItem('currentUser', JSON.stringify(data.user));
					window.currentUser = data.user;
					updateProfileUI();
					window.location.href = 'index.html';
				} else {
					showLoginError(data && data.message ? data.message : 'Invalid username or password');
				}
			}).catch(function (err) {
				console.error('Login error', err);
				showLoginError('Login failed. Please try again.');
			});
		});

		function showLoginError(msg) {
			let err = document.getElementById('loginError');
			if (!err) {
				err = document.createElement('div');
				err.id = 'loginError';
				err.style.color = '#ef4444';
				err.style.marginTop = '10px';
				err.style.fontSize = '14px';
				loginForm.appendChild(err);
			}
			err.textContent = msg;
		}
	}

	// Register form behaviors
	const registerForm = document.getElementById('registerForm');
	if (registerForm) {
		registerForm.addEventListener('submit', function (e) {
			e.preventDefault();
			const username = document.getElementById('username').value.trim();
			const password = document.getElementById('password').value.trim();
			const firstname = document.getElementById('firstname').value.trim();
			const surname = document.getElementById('surname').value.trim();
			const age = document.getElementById('age').value.trim();

			if (!username || !password || !firstname || !surname || !age) {
				showRegisterError('Please fill in all fields');
				return;
			}

			fetch('register.php', {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: 'username=' + encodeURIComponent(username) + 
					'&password=' + encodeURIComponent(password) + 
					'&firstname=' + encodeURIComponent(firstname) + 
					'&surname=' + encodeURIComponent(surname) + 
					'&age=' + encodeURIComponent(age)
			}).then(function (res) {
				return res.json().catch(function () { return { success: false }; });
			}).then(function (data) {
				if (data && data.success) {
					showRegisterSuccess();
				} else {
					showRegisterError(data && data.message ? data.message : 'Registration failed');
				}
			}).catch(function (err) {
				console.error('Register error', err);
				showRegisterError('Registration failed. Please try again.');
			});
		});

		function showRegisterError(msg) {
			let err = document.getElementById('registerError');
			if (!err) {
				err = document.createElement('div');
				err.id = 'registerError';
				err.style.color = '#ef4444';
				err.style.marginTop = '10px';
				err.style.fontSize = '14px';
				registerForm.appendChild(err);
			}
			err.textContent = msg;
		}

		function showRegisterSuccess() {
			let modal = document.getElementById('successModal');
			if (!modal) {
				modal = document.createElement('div');
				modal.id = 'successModal';
				modal.className = 'success-modal';
				modal.innerHTML = '<div class="success-modal-content">' +
					'<h2>Registration Successful!</h2>' +
					'<p>Your account has been created. Redirecting to login...</p>' +
					'</div>';
				document.body.appendChild(modal);
			}
			modal.style.display = 'flex';
			setTimeout(function () {
				window.location.href = 'login.html';
			}, 2000);
		}
	}

	const closeBtn = document.querySelector('.close-btn');
	if (closeBtn) {
		closeBtn.addEventListener('click', function () {
			window.location.href = 'index.html';
		});
	}


	// Header profile section
	var user = window.currentUser || null;
	var profileName = document.getElementById('profileName');
	var profileIndicator = document.getElementById('profileIndicator');
	var logoutBtn = document.getElementById('logoutBtn');



	function updateProfileUI() {
		var user = window.currentUser || getCurrentUser();
		var profileName = document.getElementById('profileName');
		var profileIndicator = document.getElementById('profileIndicator');
		var logoutBtn = document.getElementById('logoutBtn');
		if (profileName) {
			if (user && user.name) {
				profileName.textContent = user.name;
				if (profileIndicator) profileIndicator.classList.add('online');
				if (logoutBtn) logoutBtn.style.display = 'block';
			} else {
				profileName.textContent = 'Guest';
				if (profileIndicator) profileIndicator.classList.remove('online');
				if (logoutBtn) logoutBtn.style.display = 'none';
			}
		}
		updateHeaderButtons();
	}

	// initialize profile UI from persisted state
	window.currentUser = window.currentUser || getCurrentUser();
	updateProfileUI();
	console.log('Initial user state:', window.currentUser);
	var logoutBtnCheck = document.getElementById('logoutBtn');
	console.log('Logout button element:', logoutBtnCheck);
	console.log('Logout button display:', logoutBtnCheck ? logoutBtnCheck.style.display : 'not found');

	// Dropdown is now handled with CSS hover - no click function needed

	var logoutBtn2 = document.getElementById('logoutBtn');
	if (logoutBtn2) {
		logoutBtn2.addEventListener('click', function () {
			// Clear persisted user and update UI
			localStorage.removeItem('currentUser');
			window.currentUser = null;
			updateProfileUI();
			// Optionally show a short message then redirect
			// Use a small timeout so UI updates before navigation
			setTimeout(function () {
				window.location.href = 'login.html';
			}, 100);
		});
	}

	// ========== Note Management ==========

	// Populate notes table on dashboard
	var notesTableBody = document.getElementById('notesTableBody');
	var emptyState = document.getElementById('emptyState');
	if (notesTableBody) {
		renderNotesTable();
	}

	// Add Note form submission with success modal and redirect
var addNoteForm = document.getElementById('addNoteForm');
if (addNoteForm) {
    addNoteForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = document.getElementById('noteTitle').value.trim();
        var desc = document.getElementById('noteDescription').value.trim();
        var user = getCurrentUser();
        if (!title || !desc || !user || !user.id) {
            alert('Please fill in all fields');
            return;
        }

        fetch('add.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'user_id=' + encodeURIComponent(user.id) + '&title=' + encodeURIComponent(title) + '&description=' + encodeURIComponent(desc)
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data && data.success) {
                // Show pop-up modal
                showNoteSuccessModal('Note saved! Redirecting to dashboard...');
                // Redirect after a short delay
                setTimeout(function () {
                    window.location.href = 'dashboard.html';
                }, 1800);
            } else {
                alert(data && data.message ? data.message : 'Failed to save note');
            }
        })
        .catch(function (err) {
            alert('Error saving note');
        });
    });
}

// Success modal function
function showNoteSuccessModal(message) {
    let modal = document.getElementById('noteSuccessModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'noteSuccessModal';
        modal.className = 'success-modal';
        modal.innerHTML = '<div class="success-modal-content">' +
                          '<h2>' + message + '</h2>' +
                          '</div>';
        document.body.appendChild(modal);
    }
    modal.querySelector('h2').textContent = message;
    modal.style.display = 'flex';
}


	// Edit note form submission
	var editNoteForm = document.getElementById('editNoteForm');
	if (editNoteForm) {
		var urlParams = new URLSearchParams(window.location.search);
		var noteId = urlParams.get('id');
		var user = getCurrentUser();
		if (noteId && user && user.id) {
			// Fetch note details from backend (optional, for now just fill id)
			document.getElementById('noteId').value = noteId;
		}

		editNoteForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var id = document.getElementById('noteId').value;
			var title = document.getElementById('noteTitle').value.trim();
			var desc = document.getElementById('noteDescription').value.trim();
			var user = getCurrentUser();
			if (!id || !title || !desc || !user || !user.id) {
				alert('Please fill in all fields');
				return;
			}
			fetch('edit.php', {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: 'note_id=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(title) + '&description=' + encodeURIComponent(desc)
			}).then(function (res) {
				return res.json();
			}).then(function (data) {
				if (data && data.success) {
					showNoteSuccessModal('Note updated! Redirecting to dashboard...');
					setTimeout(function () {
						window.location.href = 'dashboard.html';
					}, 1800);
				} else {
					alert(data && data.message ? data.message : 'Failed to update note');
				}
			}).catch(function (err) {
				alert('Error updating note');
			});
// Success modal for note save/update
function showNoteSuccessModal(message) {
	let modal = document.getElementById('noteSuccessModal');
	if (!modal) {
		modal = document.createElement('div');
		modal.id = 'noteSuccessModal';
		modal.className = 'success-modal';
		modal.innerHTML = '<div class="success-modal-content">' +
			'<h2>' + message + '</h2>' +
			'</div>';
		document.body.appendChild(modal);
	}
	modal.querySelector('h2').textContent = message;
	modal.style.display = 'flex';
}
		});

		var deleteBtn = document.getElementById('deleteBtn');
		if (deleteBtn) {
			deleteBtn.addEventListener('click', function () {
				var id = document.getElementById('noteId').value;
				var user = getCurrentUser();
				if (confirm('Are you sure you want to delete this note?') && id && user && user.id) {
					fetch('../backend/delete.php', {
						method: 'POST',
						headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
						body: 'note_id=' + encodeURIComponent(id)
					}).then(function (res) {
						return res.json();
					}).then(function (data) {
						if (data && data.success) {
							alert('Note deleted!');
							window.location.href = 'dashboard.html';
						} else {
							alert(data && data.message ? data.message : 'Failed to delete note');
						}
					}).catch(function (err) {
						alert('Error deleting note');
					});
				}
			});
		}
	}
});

// ========== Utility Functions ==========

function renderNotesTable() {
	var user = getCurrentUser();
	var notesTableBody = document.getElementById('notesTableBody');
	var emptyState = document.getElementById('emptyState');
	notesTableBody.innerHTML = '';
	if (!user || !user.id) {
		emptyState.classList.add('show');
		return;
	}
	fetch('list.php', {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: 'user_id=' + encodeURIComponent(user.id)
	}).then(function (res) {
		return res.json();
	}).then(function (data) {
		if (data && data.success && Array.isArray(data.notes)) {
			if (data.notes.length === 0) {
				emptyState.classList.add('show');
				return;
			}
			emptyState.classList.remove('show');
			data.notes.forEach(function (note) {
				var row = document.createElement('tr');
				row.innerHTML = '<td>' + escapeHtml(note.title) + '</td>' +
					'<td>' + escapeHtml(note.description.substring(0, 50)) + '...</td>' +
					'<td>' + (note.date_created ? note.date_created : '') + '</td>' +
					'<td><div class="table-actions">' +
					'<a href="view.html?id=' + note.id + '" class="btn btn-view">View</a>' +
					'<a href="edit.html?id=' + note.id + '" class="btn btn-edit">Edit</a>' +
					'<button class="btn btn-delete" onclick="deleteNote(\'' + note.id + '\')">Delete</button>' +
					'</div></td>';
				notesTableBody.appendChild(row);
			});
		} else {
			emptyState.classList.add('show');
		}
	}).catch(function (err) {
		emptyState.classList.add('show');
	});
}

function deleteNote(id) {
	var user = getCurrentUser();
	if (confirm('Are you sure you want to delete this note?') && id && user && user.id) {
		fetch('delete.php', {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: 'note_id=' + encodeURIComponent(id)
		}).then(function (res) {
			return res.json();
		}).then(function (data) {
			if (data && data.success) {
				renderNotesTable();
			} else {
				alert(data && data.message ? data.message : 'Failed to delete note');
			}
		}).catch(function (err) {
			alert('Error deleting note');
		});
	}
}

function escapeHtml(text) {
	var div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}

// Fetch note details from backend for view and edit pages
function fetchNoteDetails(noteId, callback) {
	var user = getCurrentUser();
	if (!noteId || !user || !user.id) return callback(null);
	fetch('list.php', {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: 'user_id=' + encodeURIComponent(user.id)
	}).then(function (res) {
		return res.json();
	}).then(function (data) {
		if (data && data.success && Array.isArray(data.notes)) {
			var note = data.notes.find(function (n) { return String(n.id) === String(noteId); });
			callback(note || null);
		} else {
			callback(null);
		}
	}).catch(function () {
		callback(null);
	});
}

// Populate view page with note details
var noteTitle = document.querySelector('.note-title');
if (noteTitle) {
	var urlParams = new URLSearchParams(window.location.search);
	var noteId = urlParams.get('id');
	if (noteId) {
		fetchNoteDetails(noteId, function(note) {
			if (note) {
				document.querySelector('.note-title').textContent = escapeHtml(note.title);
				document.querySelector('.note-date').textContent = 'Created: ' + (note.date_created || '');
				document.querySelector('.note-content').textContent = note.description;
				var editBtn = document.getElementById('editBtn');
				if (editBtn) editBtn.href = 'edit.html?id=' + note.id;
			} else {
				document.querySelector('.note-title').textContent = 'Note not found';
				document.querySelector('.note-date').textContent = '';
				document.querySelector('.note-content').textContent = '';
			}
		});
	}
}



// Edit Note: single description
var editNoteForm = document.getElementById('editNoteForm');
if (editNoteForm) {
	var urlParams = new URLSearchParams(window.location.search);
	var noteId = urlParams.get('id');
	var user = getCurrentUser();
	if (noteId && user && user.id) {
		document.getElementById('noteId').value = noteId;
		fetchNoteDetails(noteId, function(note) {
			if (note) {
				document.getElementById('noteTitle').value = note.title || '';
				document.getElementById('noteDescription').value = Array.isArray(note.description) ? note.description.join('\n') : (note.description || '');
			} else {
				document.getElementById('noteTitle').value = '';
				document.getElementById('noteDescription').value = '';
			}
		});
	}
	editNoteForm.addEventListener('submit', function (e) {
		e.preventDefault();
		var id = document.getElementById('noteId').value;
		var title = document.getElementById('noteTitle').value.trim();
		var desc = document.getElementById('noteDescription').value.trim();
		var user = getCurrentUser();
		if (!id || !title || !desc || !user || !user.id) {
			alert('Please fill in all fields');
			return;
		}
		fetch('edit.php', {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: 'note_id=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(title) + '&description=' + encodeURIComponent(desc)
		}).then(function (res) {
			return res.json();
		}).then(function (data) {
			if (data && data.success) {
				alert('Note updated!');
				window.location.href = 'dashboard.html';
			} else {
				alert(data && data.message ? data.message : 'Failed to update note');
			}
		}).catch(function (err) {
			alert('Error updating note');
		});
	});
}

// View Note: single description
var noteTitle = document.querySelector('.note-title');
if (noteTitle) {
	var urlParams = new URLSearchParams(window.location.search);
	var noteId = urlParams.get('id');
	var noteContent = document.querySelector('.note-content');
	if (noteId && noteContent) {
		fetchNoteDetails(noteId, function(note) {
			if (note) {
				noteTitle.textContent = escapeHtml(note.title);
				document.querySelector('.note-date').textContent = 'Created: ' + (note.date_created || '');
				noteContent.textContent = Array.isArray(note.description) ? note.description.join('\n') : (note.description || '');
				var editBtn = document.getElementById('editBtn');
				if (editBtn) editBtn.href = 'edit.html?id=' + note.id;
			} else {
				noteTitle.textContent = 'Note not found';
				document.querySelector('.note-date').textContent = '';
				noteContent.textContent = '';
			}
		});
	}
}

