// Register Form Handler
if (document.getElementById("registerForm")) {
  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const messageDiv = document.getElementById("message");
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        // Store token and email
        localStorage.setItem("token", result.data.token);
        localStorage.setItem("userEmail", result.data.user.email);
        
        // Show success message
        messageDiv.style.display = "block";
        messageDiv.style.background = "#d4edda";
        messageDiv.style.color = "#155724";
        messageDiv.style.border = "2px solid #155724";
        messageDiv.textContent = "Registration successful! Redirecting...";
        
        // Redirect to home
        setTimeout(() => {
          window.location.href = "/";
        }, 1500);
      } else {
        // Show error message
        messageDiv.style.display = "block";
        messageDiv.style.background = "#f8d7da";
        messageDiv.style.color = "#721c24";
        messageDiv.style.border = "2px solid #721c24";
        
        if (result.errors && result.errors.length > 0) {
          messageDiv.innerHTML = "<strong>Validation errors:</strong><br>" + 
            result.errors.map(err => `- ${err.message}`).join("<br>");
        } else {
          messageDiv.textContent = result.message || "Registration failed";
        }
      }
    } catch (error) {
      console.error("Registration error:", error);
      messageDiv.style.display = "block";
      messageDiv.style.background = "#f8d7da";
      messageDiv.style.color = "#721c24";
      messageDiv.style.border = "2px solid #721c24";
      messageDiv.textContent = "An error occurred. Please try again.";
    }
  });
}