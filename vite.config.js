import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: page('./index.html'),
        about: page('./about.html'),
        blog: page('./blog.html'),
        post: page('./post.html'),
        videos: page('./videos.html'),
        categories: page('./categories.html'),
        'submit-tip': page('./submit-tip.html'),
        login: page('./login.html'),
        register: page('./register.html'),
        'forgot-password': page('./forgot-password.html'),
        contact: page('./contact.html'),
        privacy: page('./privacy.html'),
        404: page('./404.html'),
        login: page('./login.html'),
        register: page('./register.html'),
        'forgot-password': page('./forgot-password.html'),
      },
    },
  },
});
