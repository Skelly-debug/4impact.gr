/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
		fontFamily: {
			sans: ['Cera GR', 'Arial', 'Helvetica', 'sans-serif'],
			'custom': ['Cera GR', 'sans-serif'],
		  },
  		colors: {
  			ink: { DEFAULT: '#0A1114', soft: '#121C21' },
  			paper: { DEFAULT: '#F4F1EA', deep: '#EAE5D9' },
  			brand: { DEFAULT: '#37C1DE', deep: '#0F8CA3', dark: '#0A4F5E', tint: '#D8F2F8' }
  		},
  		keyframes: {
  			'slide-in-left': {
  				'0%': {
  					transform: 'translateX(-100%)',
  					opacity: '0'
  				},
  				'100%': {
  					transform: 'translateX(0)',
  					opacity: '1'
  				}
  			},
  			'slide-in-right': {
  				'0%': {
  					transform: 'translateX(100%)',
  					opacity: '0'
  				},
  				'100%': {
  					transform: 'translateX(0)',
  					opacity: '1'
  				}
  			}
  		},
  		animation: {
  			'slide-in': 'slide-in-left 0.8s ease-out forwards',
  			'slide-in-right': 'slide-in-right 0.8s ease-out forwards'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  variants: {},
  plugins: [
    require("tailwind-scrollbar-hide"),
    require("@tailwindcss/typography")
],
};
