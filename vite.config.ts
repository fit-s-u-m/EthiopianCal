import { defineConfig } from "vite"

export default defineConfig({
	base: "/EthiopianCal", // <-- important for GitHub Pages
	server: {
		hmr: {
			overlay: false
		}
	}
})


