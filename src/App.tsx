import RadialMediaSlices from "./components/RadialMediaSlices";

function App() {
  const data = [
    {
      id: "1",
      type: "image",
      src: "/img1.jpg",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "2",
      type: "video",
      src: "/AstroPhotography.mp4",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "3",
      type: "image",
      src: "/img2.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "4",
      type: "image",
      src: "/img3.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "5",
      type: "video",
      src: "/stargazing.mp4",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "6",
      type: "image",
      src: "/img4.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "7",
      type: "image",
      src: "/img1.jpg",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "8",
      type: "video",
      src: "/AstroPhotography.mp4",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "9",
      type: "image",
      src: "/img2.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "10",
      type: "image",
      src: "/img3.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "11",
      type: "video",
      src: "/stargazing.mp4",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
    {
      id: "12",
      type: "image",
      src: "/img4.JPG",
      label: "Nature",
      description: "Beautiful scenery of nature",
    },
  ];

  return (
    <div className="w-screen h-screen relative flex justify-center items-center flex-col gap-4">
      {/* CHANGE 1: Removed bg-amber-100 or made it bg-transparent */}
      <div className="w-full h-full flex justify-center flex-col items-center gap-4 z-10">
        {/* <RadialMediaSlices data={data} /> */}
      </div>
    </div>
  );
}

export default App;
