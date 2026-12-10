// Bootstrap 5 form validation
(() => {
  'use strict';

  // Fetch all forms that need validation
  const forms = document.querySelectorAll('form.needs-validation');

  // Loop over them and prevent submission if invalid
  Array.from(forms).forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }

      form.classList.add('was-validated');
    }, false);
  });
})();
