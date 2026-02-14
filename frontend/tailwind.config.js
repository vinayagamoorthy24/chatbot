/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'gray-950': '#030712',
                'gray-900': '#111827',
                'gray-800': '#1f2937',
                'gray-700': '#374151',
            }
        },
    },
    plugins: [],
}
