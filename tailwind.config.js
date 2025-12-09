/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Minimalist palette can be extended here
                // 'apple-gray': '#f5f5f7', etc.
            }
        },
    },
    plugins: [],
}

