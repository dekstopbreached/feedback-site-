document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('feedbackForm');
    const successMessage = document.getElementById('successMessage');
    const closeBtn = document.getElementById('closeBtn');
    const referenceNumber = document.getElementById('referenceNumber');
    const ratingInputs = document.querySelectorAll('input[name="rating"]');
    const ratingText = document.querySelector('.rating-text');
    
    // Add animation to form elements on page load
    animateFormElements();

    // Google Sheets script URL - you'll need to replace this with your actual script URL
    const scriptURL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec';
    
    // Add visual feedback when focusing on form fields
    const formInputs = document.querySelectorAll('input, textarea, select');
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.closest('.form-group').classList.add('active');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.closest('.form-group').classList.remove('active');
            }
        });
        
        // If field already has a value (e.g., after form submission error)
        if (input.value) {
            input.closest('.form-group').classList.add('active');
        }
    });
    
    // Update rating text when a star is selected
    ratingInputs.forEach(input => {
        input.addEventListener('change', function() {
            const ratingValue = this.value;
            const ratingLabels = {
                '5': 'Excellent',
                '4': 'Very Good',
                '3': 'Good',
                '2': 'Fair',
                '1': 'Poor'
            };
            ratingText.textContent = ratingLabels[ratingValue] || 'Select a rating';
        });
    });
    
    // Department selection affects feedback type options
    const departmentSelect = document.getElementById('department');
    const feedbackTypeSelect = document.getElementById('feedback_type');
    
    departmentSelect.addEventListener('change', function() {
        // You can customize this to show different feedback categories based on department
        // This is just a simple example
        if (this.value === 'Computer Science') {
            // Add a specific option for Computer Science
            addOptionIfNotExists(feedbackTypeSelect, 'Lab Equipment', 'Lab Equipment');
            addOptionIfNotExists(feedbackTypeSelect, 'Software Resources', 'Software Resources');
        } else {
            // Remove department-specific options
            removeOptionIfExists(feedbackTypeSelect, 'Lab Equipment');
            removeOptionIfExists(feedbackTypeSelect, 'Software Resources');
        }
    });
    
    function addOptionIfNotExists(selectElement, value, text) {
        let exists = false;
        for (let i = 0; i < selectElement.options.length; i++) {
            if (selectElement.options[i].value === value) {
                exists = true;
                break;
            }
        }
        if (!exists) {
            const option = document.createElement('option');
            option.value = value;
            option.text = text;
            selectElement.add(option);
        }
    }
    
    function removeOptionIfExists(selectElement, value) {
        for (let i = 0; i < selectElement.options.length; i++) {
            if (selectElement.options[i].value === value) {
                selectElement.remove(i);
                break;
            }
        }
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        
        // Validate form before submission
        if (!validateForm()) {
            return false;
        }
        
        // Show loading state on button
        const submitBtn = document.getElementById('submitBtn');
        const originalBtnText = submitBtn.textContent;
        const originalIcon = submitBtn.innerHTML.split('</i>')[0] + '</i>';
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;
        
        // Collect form data
        const formData = new FormData(form);
        
        // Handle anonymous submission
        const anonymousCheckbox = document.getElementById('anonymous');
        if (anonymousCheckbox.checked) {
            formData.set('name', 'Anonymous');
            formData.set('email', 'anonymous@example.com');
            formData.set('student_id', 'ANON-' + Math.floor(Math.random() * 10000));
        }
        
        // Add timestamp
        formData.append('timestamp', new Date().toISOString());
        
        // Generate reference number
        const refNumber = generateReferenceNumber();
        
        // Create teacher evaluation data object to store
        const feedbackData = {
            type: 'teacher_evaluation',
            date: new Date().toLocaleDateString(),
            teacher_name: formData.get('teacher_name') || 'Not specified',
            course_code: formData.get('course_code') || 'Not specified',
            category: formData.get('feedback_type') || 'Not specified',
            title: formData.get('subject') || 'Not specified',
            evaluation: formData.get('message') || '',
            suggestions: formData.get('suggestions') || '',
            rating: formData.get('rating') || '0',
            student_name: anonymousCheckbox.checked ? 'Anonymous' : (formData.get('name') || 'Not provided'),
            student_id: anonymousCheckbox.checked ? 'ANON-' + Math.floor(Math.random() * 10000) : (formData.get('student_id') || 'Not provided'),
            student_email: anonymousCheckbox.checked ? 'anonymous@example.com' : (formData.get('email') || 'Not provided'),
            student_department: formData.get('department') || 'Not specified',
            follow_up: formData.get('follow_up') === 'on' ? 'Yes' : 'No',
            timestamp: new Date().toISOString()
        };
        
        // Add reference number to the data
        feedbackData.referenceNumber = refNumber;
        
        // Store in localStorage
        storeFeedbackData(feedbackData);
        
        // Send data to Google Sheets
        fetch(scriptURL, { method: 'POST', body: formData })
            .then(response => {
                if (response.ok) {
                    // Set reference number in success message
                    referenceNumber.textContent = refNumber;
                    
                    // Show success message
                    successMessage.classList.add('show');
                    
                    // Reset form and rating text
                    form.reset();
                    ratingText.textContent = 'Select a rating';
                } else {
                    alert('Something went wrong. Please try again.');
                }
                
                // Reset button
                submitBtn.innerHTML = originalIcon + ' ' + originalBtnText.trim();
                submitBtn.disabled = false;
            })
            .catch(error => {
                console.error('Error!', error.message);
                alert('Error submitting form. Please try again.');
                
                // Reset button
                submitBtn.innerHTML = originalIcon + ' ' + originalBtnText.trim();
                submitBtn.disabled = false;
            });
    });

    // Close success message when close button is clicked
    closeBtn.addEventListener('click', () => {
        successMessage.classList.remove('show');
    });
    
    // Also close success message when clicking outside the content
    successMessage.addEventListener('click', function(e) {
        if (e.target === this) {
            successMessage.classList.remove('show');
        }
    });
    
    // Form validation function
    function validateForm() {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                highlightError(field, 'This field is required');
            } else {
                removeError(field);
            }
        });
        
        // Email validation
        const emailField = document.getElementById('email');
        if (emailField.value && !validateEmail(emailField.value)) {
            isValid = false;
            highlightError(emailField, 'Please enter a valid college email address');
        }
        
        return isValid;
    }
    
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    function highlightError(field, message) {
        removeError(field); // Remove any existing error first
        
        const formGroup = field.closest('.form-group');
        formGroup.classList.add('error');
        
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message';
        errorMessage.textContent = message;
        
        formGroup.appendChild(errorMessage);
        
        // Add shake animation
        field.classList.add('shake');
        setTimeout(() => {
            field.classList.remove('shake');
        }, 500);
    }
    
    function removeError(field) {
        const formGroup = field.closest('.form-group');
        formGroup.classList.remove('error');
        
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
    }
    
    // Animate form elements on page load
    function animateFormElements() {
        const formElements = document.querySelectorAll('.form-group, button');
        formElements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.5s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, 100 + (index * 50));
        });
    }
    
    // Generate a unique reference number for the feedback
     function generateReferenceNumber() {
         const date = new Date();
         const year = date.getFullYear().toString().substr(-2);
         const month = (date.getMonth() + 1).toString().padStart(2, '0');
         const day = date.getDate().toString().padStart(2, '0');
         const hours = date.getHours().toString().padStart(2, '0');
         const minutes = date.getMinutes().toString().padStart(2, '0');
         const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
         
         return `FB-${year}${month}${day}-${hours}${minutes}-${random}`;
     }
     
     // Store feedback data in localStorage
     function storeFeedbackData(data) {
         // Get existing feedback data or initialize empty array
         let feedbackList = JSON.parse(localStorage.getItem('feedbackData')) || [];
         
         // Add new feedback data with timestamp
         data.submittedAt = new Date().toISOString();
         feedbackList.push(data);
         
         // Store updated list back to localStorage
         localStorage.setItem('feedbackData', JSON.stringify(feedbackList));
     }
});