# Frontend Installation Instructions

## If npm install is failing, try these solutions:

### Option 1: Use Yarn (Recommended)
```bash
cd client
yarn install
yarn start
```

### Option 2: Manual Package Installation
```bash
cd client

# Install packages one by one
npm install react-router-dom@6.28.0 --save
npm install axios@1.7.7 --save
npm install tailwindcss@3.4.1 --save-dev
npm install postcss@8.4.38 --save-dev
npm install autoprefixer@10.4.19 --save-dev
```

### Option 3: Fix npm Cache Issue
```bash
cd client

# Clear npm cache completely
npm cache clean --force

# Delete node_modules and package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json -ErrorAction SilentlyContinue

# Reinstall
npm install --legacy-peer-deps
```

### Option 4: Update npm
```bash
npm install -g npm@latest
cd client
npm install
```

## After Installation

Once dependencies are installed, start the frontend:
```bash
cd client
npm start
```

The app will open at `http://localhost:3000`


