import type React from "react";

export const InfoPage: React.FC = () => {
  return (
    <div className="p-8 min-h-screen w-screen px-54 text-neutral-400 bg-bg py-16 md:py-16 sm:px-32 md:px-54 lg:px-72 xl:px-128 text-sm md:text-sm"> 
      <header>
        <h1 className="text-2xl font-semibold mb-4 text-neutral-50">About This Project</h1>
        <p className="mb-3 text-justify">
            TeamFlow is a student time management application designed to help students organize their tasks, track progress, and collaborate with peers. This project was developed as part of the Naver Vietnam AI Hackathon 2025.
        </p>
        <p className="mb-3 text-justify">
            Key features include task management, calendar integration, progress dashboards, and team collaboration tools (currently in development). The app interface is built with a focus on simplicity and usability, ensuring that students can easily manage their workload.
        </p>
        <p className="mb-3 text-justify">
            Core technologies used in this project include React, TypeScript, Tailwind CSS, along with various libraries for state management and API interactions. The backend is powered by Supabase database for data storage.

        </p>
        <p className="mb-6 text-justify">
            Thank you for reviewing my project! Please reach out if you have any feedback.
        </p>
        <h2 className="text-lg text-neutral-50">About me</h2>
        <p className="mb-3 text-justify">
            I'm Nguyen Quy Trung, a sophomore at the Hanoi University of Science and Technology, majoring in Computer Science. I'm passionate about web development and AI technologies, and I'm excited to apply my skills in real-world projects. 
        </p>
        <p className="mb-3 text-justify">
            You can find me on <a href="https://www.linkedin.com/in/trung-nguyen-quy/" className="text-blue-400 hover:underline">LinkedIn</a> or email me at <a href="mailto:quytrung2406@gmail.com" className="text-blue-400 hover:underline">quytrung2406@gmail.com</a>.
        </p>
        
      </header>
    </div>
  );
}