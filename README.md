# Detective Board

A full-featured "Detective Board" web application built with Vite, React, TypeScript, and TailwindCSS. Create an infinite canvas workspace for organizing evidence, connecting clues, and solving mysteries!

## ✨ Features

### 🎯 **Infinite Canvas**
- Seamless pan and zoom
- Middle mouse button for quick panning
- Scroll wheel to zoom in/out

### 📌 **Pin Animation**
- Every element has a realistic pin that "sticks" it to the board
- Pin lifts up when dragging or selecting elements
- Pins appear on connection endpoints for the "red string" effect
- Smooth shadow animations for depth

### 📝 **Element Types**

#### **Sticky Notes**
- Double-click to edit text inline
- Customizable colors
- Resizable with transformer
- Drag and drop

#### **Evidence Cards**
- Title, image, tags, and timestamp
- Auto-sorted in timeline view
- Visual categorization with tags
- Drag and drop

#### **Images**
- Upload with automatic OCR text extraction (Tesseract.js)
- **Maintains aspect ratio** - no more squished photos!
- Resizable with transformer
- Image filters (brightness, contrast, grayscale)
- Drag and drop

#### **Connecting Lines**
- "Red string" detective board effect
- Connect any two elements
- Pins at both endpoints
- Dynamic updates when elements move

### 🎨 **Interactions**

- **Drag & Drop**: Smooth movement with lift animation
- **Multi-select**: Shift + Click to select multiple items
- **Resize**: Transform handles on selected elements
- **Layer Control**: 
  - Bring to Front (Ctrl + ])
  - Send to Back (Ctrl + [)
  - Visual layering for complex boards
- **Grouping**: 
  - Group elements (Ctrl + G)
  - Ungroup (Ctrl + Shift + G)
- **Connection Mode**: Click the Link icon to connect elements

### 🔍 **Search & Timeline**

- **Real-time Search**: Highlights matching text in notes and OCR data
- **Timeline View**: Visualize evidence chronologically
- **Date-based Organization**: Evidence cards auto-sort by timestamp

### ⌨️ **Keyboard Shortcuts**

| Shortcut | Action |
|----------|--------|
| `Delete` / `Backspace` | Delete selected elements |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` / `Ctrl + Shift + Z` | Redo |
| `Ctrl + G` | Group selected elements |
| `Ctrl + Shift + G` | Ungroup |
| `Ctrl + ]` | Bring to Front |
| `Ctrl + [` | Send to Back |
| `Shift + Click` | Multi-select |
| `Double Click` (on note) | Edit text |

### 💾 **Save & Export**

- **Save Board**: Export entire board state as JSON
- **Load Board**: Import previously saved boards
- **Export Image**: Download board as high-quality PNG

## 🚀 Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

## 📖 Usage Guide

### Adding Elements
- **Note**: Click the sticky note icon in toolbar
- **Evidence Card**: Click the file icon in toolbar
- **Image**: Click the image icon and select a file (OCR runs automatically)

### Connecting Elements
1. Click the **Link** icon in toolbar to enter Connect Mode
2. Click on the first element
3. Click on the second element
4. Connection is created with pins at both ends
5. Exit Connect Mode automatically or click Link icon again

### Editing Notes
- **Double-click** any sticky note to edit text
- Type your content
- Click outside or press Tab to save

### Timeline View
1. Click the **Calendar** icon to toggle timeline
2. Evidence cards appear sorted by timestamp
3. Hover over timeline items to see details

### Search
- Type in the search bar
- Matching elements highlight with yellow glow
- Searches through note text and OCR data

### Layer Management
- Select an element
- Click **Arrow Up** to bring to front
- Click **Arrow Down** to send to back
- Or use keyboard shortcuts: `Ctrl + ]` and `Ctrl + [`

## 🎨 Visual Features

### Pin Animation
- Pins appear at the top center of each element
- **Lifted state**: When dragging or selected, pins pull up with enhanced shadow
- **Connection pins**: Small pins mark where lines connect to elements
- **Realistic shadows**: Dynamic shadows create depth

### Drag Animations
- Elements lift off the board when dragging
- Enhanced shadow blur and offset
- Smooth transitions back to resting state

### Aspect Ratio Preservation
- Images automatically maintain their original proportions
- No more stretched or squished photos
- Resize handles respect aspect ratio

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── EvidenceCard.tsx    # Evidence card element
│   │   ├── EvidenceImage.tsx   # Image element with OCR
│   │   ├── StickyNote.tsx      # Editable note element
│   │   ├── ConnectionLine.tsx  # Red string connections
│   │   ├── Pin.tsx             # Reusable pin component
│   │   ├── Timeline.tsx        # Timeline view
│   │   └── Toolbar.tsx         # Main toolbar
│   ├── canvas/
│   │   ├── CanvasStage.tsx     # Main Konva stage
│   │   └── LayerElements.tsx   # Element rendering layer
│   ├── store/
│   │   └── boardStore.ts       # Zustand state management
│   ├── hooks/
│   │   ├── usePanZoom.ts       # Pan/zoom logic
│   │   └── useKeyboardShortcuts.ts # Keyboard controls
│   ├── utils/
│   │   └── ocr.ts              # Tesseract OCR integration
│   └── types/
│       └── board.ts            # TypeScript types
```

## 🛠️ Technologies

- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Konva.js** - Canvas rendering
- **Zustand** - State management
- **Tesseract.js** - OCR
- **date-fns** - Date formatting
- **framer-motion** - Animations
- **file-saver** - File downloads

## 🎯 Tips & Tricks

1. **Middle Mouse Button**: Use your scroll wheel button to pan around the canvas quickly
2. **Shift Select**: Hold Shift while clicking to select multiple elements
3. **Quick Connect**: Enter Connect Mode once and create multiple connections in sequence
4. **Search Everything**: The search bar finds text in both notes and OCR-extracted text from images
5. **Layer Organization**: Use Bring to Front/Send to Back to organize overlapping elements
6. **Timeline Navigation**: Click timeline items to see evidence chronologically

## 📝 License

MIT License - feel free to use this for your detective work! 🕵️

---

**Happy Investigating!** 🔍
