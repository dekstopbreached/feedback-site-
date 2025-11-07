document.addEventListener('DOMContentLoaded', function() {
    const tableBody = document.getElementById('tableBody');
    const noDataMessage = document.getElementById('noDataMessage');
    const searchInput = document.getElementById('searchInput');
    const refreshBtn = document.getElementById('refreshBtn');
    const exportBtn = document.getElementById('exportBtn');
    const paginationContainer = document.getElementById('pagination');
    
    // Configuration
    const itemsPerPage = 10;
    let currentPage = 1;
    let feedbackData = [];
    let filteredData = [];
    
    // Initialize
    loadFeedbackData();
    
    // Event listeners
    searchInput.addEventListener('input', function() {
        filterData(this.value);
    });
    
    refreshBtn.addEventListener('click', function() {
        loadFeedbackData();
    });
    
    exportBtn.addEventListener('click', function() {
        exportToCSV();
    });
    
    // Functions
    function loadFeedbackData() {
        // In a real application, this would be an API call to fetch data
        // For now, we'll use mock data or try to load from localStorage
        
        // Check if we have data in localStorage (from form submissions)
        const storedData = localStorage.getItem('feedbackData');
        
        if (storedData) {
            try {
                feedbackData = JSON.parse(storedData);
                // Transform the data to match our table structure if needed
                feedbackData = feedbackData.map(item => {
                    return {
                        date: item.date || item.submittedAt || item.timestamp || new Date().toISOString(),
                        name: item.student_name || item.name || 'Anonymous',
                        department: item.student_department || item.department || 'Not specified',
                        category: item.category || item.feedback_type || 'General',
                        subject: item.teacher_name ? `${item.teacher_name} - ${item.course_code || 'No course'} - ${item.title || 'No title'}` : (item.subject || item.message || 'No subject'),
                        rating: item.rating || 0,
                        comments: item.evaluation || item.message || item.comments || '',
                        suggestions: item.suggestions || '',
                        reference: item.referenceNumber || generateReferenceNumber(new Date())
                    };
                });
            } catch (e) {
                console.error('Error parsing stored feedback data:', e);
                feedbackData = generateMockData();
            }
        } else {
            // If no stored data, generate mock data
            feedbackData = generateMockData();
        }
        
        // Reset search and pagination
        searchInput.value = '';
        currentPage = 1;
        
        // Update the display
        filteredData = [...feedbackData];
        updateTable();
    }
    
    function generateMockData() {
        // Generate some sample data for demonstration
        const departments = ['Computer Science', 'Engineering', 'Business', 'Arts', 'Science', 'Medicine', 'Law'];
        const categories = ['Teaching Quality', 'Course Content', 'Grading Fairness', 'Availability', 'Communication Skills', 'Other'];
        const teachers = [
            'Dr. Smith',
            'Prof. Johnson',
            'Dr. Williams',
            'Prof. Brown',
            'Dr. Jones',
            'Prof. Garcia',
            'Dr. Miller',
            'Prof. Davis',
            'Dr. Rodriguez',
            'Prof. Martinez'
        ];
        const subjects = [
            'Excellent teaching methods and clear explanations',
            'Provides helpful feedback on assignments',
            'Always available during office hours',
            'Course materials need updating',
            'Grading seems inconsistent',
            'Very knowledgeable about the subject',
            'Engaging and interactive lectures',
            'Responds quickly to student questions',
            'Assignments are relevant and challenging',
            'Could improve communication of expectations'
        ];
        const comments = [
            'I really appreciated how the teacher took time to explain difficult concepts.',
            'The teacher needs to provide more timely feedback on assignments.',
            'One of the best teachers in the department, very passionate about the subject.',
            'Course materials should be updated to reflect current industry standards.',
            'The grading rubric was unclear and seemed to change throughout the semester.',
            'The teacher was always willing to help outside of class hours.',
            'Lectures were engaging and made complex topics easier to understand.',
            'More practical examples would help students apply theoretical knowledge.',
            'The teacher created a positive learning environment for all students.',
            'Communication could be improved regarding assignment expectations.'
        ];
        
        const mockData = [];
        
        // Generate between 5 and 25 records
        const numRecords = Math.floor(Math.random() * 21) + 5;
        
        for (let i = 0; i < numRecords; i++) {
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30)); // Random date within last 30 days
            
            const department = departments[Math.floor(Math.random() * departments.length)];
            const category = categories[Math.floor(Math.random() * categories.length)];
            const teacher = teachers[Math.floor(Math.random() * teachers.length)];
            const subject = `${teacher} - ${subjects[Math.floor(Math.random() * subjects.length)]}`;
            const comment = comments[Math.floor(Math.random() * comments.length)];
            const rating = Math.floor(Math.random() * 5) + 1; // 1-5 rating
            
            mockData.push({
                date: date.toISOString(),
                name: Math.random() > 0.2 ? 'Student ' + (i + 1) : 'Anonymous',
                department: department,
                category: category,
                subject: subject,
                comments: comment,
                rating: rating,
                reference: generateReferenceNumber(date)
            });
        }
        
        return mockData;
    }
    
    function generateReferenceNumber(date) {
        const year = date.getFullYear().toString().substr(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `FB-${year}${month}${day}-${hours}${minutes}-${random}`;
    }
    
    function filterData(searchTerm) {
        if (!searchTerm.trim()) {
            filteredData = [...feedbackData];
        } else {
            searchTerm = searchTerm.toLowerCase();
            filteredData = feedbackData.filter(item => {
                return (
                    (item.name && item.name.toLowerCase().includes(searchTerm)) ||
                    (item.department && item.department.toLowerCase().includes(searchTerm)) ||
                    (item.category && item.category.toLowerCase().includes(searchTerm)) ||
                    (item.subject && item.subject.toLowerCase().includes(searchTerm)) ||
                    (item.reference && item.reference.toLowerCase().includes(searchTerm))
                );
            });
        }
        
        currentPage = 1; // Reset to first page when filtering
        updateTable();
    }
    
    function updateTable() {
        // Clear the table
        tableBody.innerHTML = '';
        
        if (filteredData.length === 0) {
            // Show no data message
            noDataMessage.style.display = 'block';
            paginationContainer.style.display = 'none';
            return;
        }
        
        // Hide no data message
        noDataMessage.style.display = 'none';
        
        // Calculate pagination
        const totalPages = Math.ceil(filteredData.length / itemsPerPage);
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = Math.min(startIndex + itemsPerPage, filteredData.length);
        
        // Display current page data
        for (let i = startIndex; i < endIndex; i++) {
            const item = filteredData[i];
            const row = document.createElement('tr');
            
            // Format date
            const date = new Date(item.date);
            const formattedDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
            
            // Create star rating display
            const ratingStars = createRatingStars(item.rating);
            
            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>${item.name}</td>
                <td>${item.department}</td>
                <td>${item.category}</td>
                <td>${item.subject}</td>
                <td>${ratingStars}</td>
                <td>${item.reference}</td>
                <td class="comments-cell" title="${item.comments}">${item.comments.length > 50 ? item.comments.substring(0, 50) + '...' : item.comments}</td>
            `;
            
            tableBody.appendChild(row);
        }
        
        // Update pagination controls
        updatePagination(totalPages);
    }
    
    function createRatingStars(rating) {
        let stars = '<div class="rating-display">';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        stars += '</div>';
        return stars;
    }
    
    function updatePagination(totalPages) {
        paginationContainer.innerHTML = '';
        
        if (totalPages <= 1) {
            paginationContainer.style.display = 'none';
            return;
        }
        
        paginationContainer.style.display = 'flex';
        
        // Previous button
        const prevButton = document.createElement('button');
        prevButton.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevButton.disabled = currentPage === 1;
        prevButton.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                updateTable();
            }
        });
        paginationContainer.appendChild(prevButton);
        
        // Page buttons
        const maxButtons = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
        let endPage = Math.min(totalPages, startPage + maxButtons - 1);
        
        if (endPage - startPage + 1 < maxButtons) {
            startPage = Math.max(1, endPage - maxButtons + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const pageButton = document.createElement('button');
            pageButton.textContent = i;
            if (i === currentPage) {
                pageButton.classList.add('active');
            }
            pageButton.addEventListener('click', function() {
                currentPage = i;
                updateTable();
            });
            paginationContainer.appendChild(pageButton);
        }
        
        // Next button
        const nextButton = document.createElement('button');
        nextButton.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextButton.disabled = currentPage === totalPages;
        nextButton.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                updateTable();
            }
        });
        paginationContainer.appendChild(nextButton);
    }
    
    function exportToCSV() {
        if (filteredData.length === 0) {
            alert('No data to export');
            return;
        }
        
        // Create CSV content
        const headers = ['Date', 'Student Name', 'Department', 'Evaluation Type', 'Teacher & Course', 'Rating', 'Comments', 'Suggestions', 'Reference'];
        let csvContent = headers.join(',') + '\n';
        
        filteredData.forEach(item => {
            const date = new Date(item.date);
            const formattedDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
            
            // Escape any quotes in text fields to prevent CSV formatting issues
            const escapeCsvValue = (value) => {
                if (value === null || value === undefined) return '';
                return `"${String(value).replace(/"/g, '""')}"`;
            };
            
            const row = [
                formattedDate,
                escapeCsvValue(item.name),
                escapeCsvValue(item.department),
                escapeCsvValue(item.category),
                escapeCsvValue(item.subject),
                item.rating,
                escapeCsvValue(item.comments || ''),
                escapeCsvValue(item.suggestions || ''),
                item.reference
            ];
            
            csvContent += row.join(',') + '\n';
        });
        
        // Create download link
        const encodedUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'teacher_feedback_data.csv');
        document.body.appendChild(link);
        
        // Trigger download and clean up
        link.click();
        document.body.removeChild(link);
        
        // Also save a copy to localStorage for backup
        localStorage.setItem('feedbackDataCSV', csvContent);
        alert('CSV file downloaded and saved to browser storage!');
    }
});