document.addEventListener('DOMContentLoaded', function () {
    const schemeInputs = document.querySelectorAll('input[name="scheme"]');
    const body = document.body;
    schemeInputs.forEach(input => {
        input.addEventListener('change', function () {
            if (this.checked) {
                body.classList.forEach(className => {
                    if (className.startsWith('scheme-')) {
                        body.classList.remove(className);
                    }
                });
                body.classList.add(this.value);
            }
        });
    });
});
