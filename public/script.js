// Helper function to get token
function getToken() {
  return localStorage.getItem("token");
}

// Helper function to check if user is logged in
function isLoggedIn() {
  return !!getToken();
}

// Helper function to logout
function logout() {
  localStorage.removeItem("token");
  window.location.href = "/login.html";
}

// Check authentication on protected pages
function checkAuth() {
  if (!isLoggedIn()) {
    window.location.href = "/login.html";
  }
}

// LOAD HISTORY
if (document.getElementById("history")) {
  checkAuth();
  
  fetch("/api/moods", {
    headers: {
      "Authorization": `Bearer ${getToken()}`
    }
  })
    .then(res => {
      if (res.status === 401 || res.status === 403) {
        logout();
        return;
      }
      return res.json();
    })
    .then(result => {
      if (!result) return;
      
      const container = document.getElementById("history");
      
      if (!result.success || result.data.length === 0) {
        container.innerHTML = "<p>No moods recorded yet. Start by adding your first mood!</p>";
        return;
      }
      
      result.data.forEach(m => {
        // Format date to readable format
        let formattedDate = 'No date';
        if (m.date) {
          const dateObj = new Date(m.date);
          formattedDate = dateObj.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
        }
        
        container.innerHTML += `
          <div>
            <p><strong>Date:</strong> ${formattedDate}</p>
            <p><strong>Mood:</strong> ${m.mood}</p>
            <p><strong>Note:</strong> ${m.note || 'No note'}</p>
            ${m.image ? `<img src="/uploads/${m.image}" width="100">` : ''}
            <br>
            <a href="/edit/${m.id}">Edit</a>
            <button onclick="deleteMood(${m.id})">Delete</button>
            <hr>
          </div>
        `;
      });
    })
    .catch(error => {
      console.error("Error loading moods:", error);
      document.getElementById("history").innerHTML = "<p>Error loading moods. Please try again.</p>";
    });
}

// CREATE MOOD
if (document.getElementById("moodForm")) {
  checkAuth();
  
  document.getElementById("moodForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    let imageFile = document.getElementById("imageInput").files[0];
    let filename = "";

    if (imageFile) {
      const formData = new FormData();
      formData.append("image", imageFile);
      
      try {
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${getToken()}`
          },
          body: formData,
        });
        
        if (uploadRes.status === 401 || uploadRes.status === 403) {
          logout();
          return;
        }
        
        const uploadData = await uploadRes.json();
        if (uploadData.success) {
          filename = uploadData.data.filename;
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }

    const data = {
      date: e.target.date.value,
      mood: e.target.mood.value,
      note: e.target.note.value,
      image: filename
    };

    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify(data),
      });

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      const result = await response.json();
      
      if (result.success) {
        window.location.href = "/history";
      } else {
        alert(result.message || "Failed to create mood");
      }
    } catch (error) {
      console.error("Error creating mood:", error);
      alert("An error occurred. Please try again.");
    }
  });
}

// DELETE MOOD
async function deleteMood(id) {
  if (!confirm("Are you sure you want to delete this mood?")) {
    return;
  }
  
  try {
    const response = await fetch("/api/moods/" + id, { 
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${getToken()}`
      }
    });
    
    if (response.status === 401 || response.status === 403) {
      logout();
      return;
    }
    
    const result = await response.json();
    
    if (result.success) {
      location.reload();
    } else {
      alert(result.message || "Failed to delete mood");
    }
  } catch (error) {
    console.error("Error deleting mood:", error);
    alert("An error occurred. Please try again.");
  }
}

// EDIT MOOD (if edit page exists)
if (document.getElementById("editForm")) {
  checkAuth();
  
  // Get mood ID from URL
  const pathParts = window.location.pathname.split('/');
  const moodId = pathParts[pathParts.length - 1];
  
  // Load mood data
  fetch(`/api/moods/${moodId}`, {
    headers: {
      "Authorization": `Bearer ${getToken()}`
    }
  })
    .then(res => {
      if (res.status === 401 || res.status === 403) {
        logout();
        return;
      }
      return res.json();
    })
    .then(result => {
      if (!result || !result.success) {
        alert("Mood not found");
        window.location.href = "/history";
        return;
      }
      
      const mood = result.data;
      document.getElementById("editMood").value = mood.mood;
      document.getElementById("editNote").value = mood.note || '';
      document.getElementById("editDate").value = new Date(mood.date).toISOString().split('T')[0];
    })
    .catch(error => {
      console.error("Error loading mood:", error);
      alert("Error loading mood data");
    });
  
  // Handle form submission
  document.getElementById("editForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const data = {
      mood: document.getElementById("editMood").value,
      note: document.getElementById("editNote").value,
      date: document.getElementById("editDate").value,
    };
    
    try {
      const response = await fetch(`/api/moods/${moodId}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify(data),
      });
      
      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }
      
      const result = await response.json();
      
      if (result.success) {
        window.location.href = "/history";
      } else {
        alert(result.message || "Failed to update mood");
      }
    } catch (error) {
      console.error("Error updating mood:", error);
      alert("An error occurred. Please try again.");
    }
  });
}