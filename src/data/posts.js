// Mock posts and users
const posts = [
  {
    id: 1,
    user: {
      id: "u1",
      name: "Asha Patel",
      role: "Frontend Dev",
      avatar: "https://i.pravatar.cc/60?img=12"
    },
    projectImage: "https://picsum.photos/seed/p1/800/500",
    title: "React Task Tracker",
    description: "A lightweight task management app built with React + Context API. Has drag & drop and local persistence.",
    likes: 12,
    liked: false
  },
  {
    id: 2,
    user: {
      id: "u2",
      name: "Ravi Kumar",
      role: "ML Engineer",
      avatar: "https://i.pravatar.cc/60?img=5"
    },
    projectImage: "https://picsum.photos/seed/p2/800/500",
    title: "Image Classifier",
    description: "Transfer learning pipeline using TensorFlow. Deployed as a Flask microservice.",
    likes: 28,
    liked: true
  },
  {
    id: 3,
    user: {
      id: "u3",
      name: "Neha Singh",
      role: "Fullstack",
      avatar: "https://i.pravatar.cc/60?img=30"
    },
    projectImage: "https://picsum.photos/seed/p3/800/500",
    title: "E-comm Starter Kit",
    description: "React + Node + Mongo boilerplate for quick e-commerce prototypes. Includes payment stubs.",
    likes: 9,
    liked: false
  }
];

export default posts;
