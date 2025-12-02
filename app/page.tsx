"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const BACKGROUND_COLOR = "bg-[#0F0F0F]";
const CARD_BG_COLOR = "bg-[#1A1A1A]";
const ACCENT_COLOR = "bg-[#FF9900]";
const SECOND_ACCENT = "bg-[#FF6600]";

export default function Home() {
  const skills = [
    { name: "Teamwork", level: 90 },
    { name: "Communication", level: 85 },
    { name: "HTML", level: 80 },
    { name: "CSS", level: 75 },
  ];

  const interests = [
    { name: "Design", level: 95 },
    { name: "UI/UX Exploration", level: 90 },
    { name: "Photography", level: 80 },
    { name: "Technology", level: 85 },
  ];
  
 const education = [
    { year: "2022-2023", school: "Cordova National High School" },
    { year: "2016-2017", school: "BangBang Elementary School" },
  ];

  return (
    <main className={`min-h-screen ${BACKGROUND_COLOR} text-white font-sans`}>
      <section className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center py-20 px-6 lg:px-16">
        <div className="lg:w-3/5 mb-10 lg:mb-0">
          <h1 className="text-5xl font-extrabold mb-2">Hello!</h1>
          <h2 className="text-4xl font-bold mb-4">
            I'm <span className="text-[#FF9900]">Justine Keith B Macan</span>
          </h2>
          <p className="text-white/70 mb-6 max-w-lg">
A web developer skilled in building functional, user-friendly, and visually appealing digital experiences using React, Next.js, and modern UI/UX design practices.          </p>
          <Link
            href="#portfolio"
            className="inline-block border border-white/50 px-8 py-3 rounded-md hover:bg-white/10 transition-colors"
          >
            See Portfolio
          </Link>
        </div>
        <div className="lg:w-2/5 relative h-[400px] w-full">
          <Image
            src="/asnor.jpg"
            alt="Justine Keith B Macan"
            fill
            className="object-cover rounded-lg"
            priority
          />
        </div>
      </section>

      <hr className="border-gray-800 my-16" />

      <section id="about" className="max-w-7xl mx-auto px-6 lg:px-16 mb-20">
        <h3 className="text-sm text-white/70 uppercase mb-2">Who I Am</h3>
        <h2 className="text-4xl font-extrabold mb-6">About Me</h2>
        <div className="lg:grid lg:grid-cols-3 lg:gap-12">
          <p className="text-white/70 col-span-2 mb-6 lg:mb-0 text-lg">
            Hi, I'm Justine Keith Macan, a graduate of Cordova National High School. 
  My name is Justine Macan, a Bachelor of Science in Information Technology (BSIT) student.
 passionate about technology. My journey began with a curiosity for computers and grew into a commitment to mastering programming, web development, databases, and networking. As a student, I've gained both technical and soft skills through hands-on projects and collaboration. Although the path is challenging, I stay motivated by the opportunities IT offers to innovate and solve real-world problems. My goal is to become a skilled IT professional ready to shape the digital future.
</p>
        </div>
      </section>

      <hr className="border-gray-800 my-16" />

      <section className="max-w-7xl mx-auto px-6 lg:px-16 grid lg:grid-cols-2 gap-12">
        <div className={`${CARD_BG_COLOR} p-6 rounded-lg`}>
          <h3 className="text-sm text-white/70 uppercase mb-4">Education</h3>
          {education.map((edu, idx) => (
            <div key={idx} className="mb-3">
              <p className="text-[#FF9900] font-bold">{edu.year}</p>
              <p className="text-white">{edu.school}</p>
            </div>
          ))}
        </div>

        <div className={`${CARD_BG_COLOR} p-6 rounded-lg`}>
          <h3 className="text-sm text-white/70 uppercase mb-4"> Skills </h3>
          {skills.map((skill, idx) => (
            <div key={idx} className="mb-3">
              <p className="text-white mb-1">{skill.name}</p>
              <div className="w-full h-3 bg-gray-700 rounded">
                <div
                  className={`${ACCENT_COLOR} h-3 rounded`}
                  style={{ width: `${skill.level}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-gray-800 my-16" />

      <section id="portfolio" className="max-w-7xl mx-auto px-6 lg:px-16 mb-20">
        <h3 className="text-sm text-white/70 uppercase mb-2">My Work</h3>
        <h2 className="text-4xl font-extrabold mb-6">Recent Projects</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className={`${CARD_BG_COLOR} p-6 rounded-lg`}>
            <h4 className="text-xl font-bold mb-2">FCFS Scheduler Simulator</h4>
            <p className="text-white/70 mb-4">
              A simulator for the First-Come, First-Served (FCFS) CPU scheduling algorithm.
            </p>
            <Link
              href="/projects/fcfs"
              target="_blank"
              className="text-[#FF9900] hover:text-[#FF6600] font-semibold"
            >
              View Project →
            </Link>
          </div>
          <div className={`${CARD_BG_COLOR} p-6 rounded-lg`}>
            <h4 className="text-xl font-bold mb-2">Asnor Shop</h4>
            <p className="text-white/70 mb-4">
              E-commerce mockup with product browsing and secure checkout.
            </p>
            <Link
              href="https://bisakolshop.vercel.app/"
              target="_blank"
              className="text-[#FF9900] hover:text-[#FF6600] font-semibold"
            >
              View Project →
            </Link>
          </div>
        </div>
      </section>

      <hr className="border-gray-800 my-16" />

      <section
        id="contact"
        className="max-w-7xl mx-auto px-6 lg:px-16 mb-20 text-white"
      >
        <h3 className="text-sm text-white/70 uppercase mb-2"></h3>
        <h2 className="text-4xl font-extrabold mb-6">Contact Me</h2>

        <div className="grid md:grid-cols-2 gap-8">
          <div className={`${CARD_BG_COLOR} p-6 rounded-lg`}>
            <h4 className="text-lg font-bold mb-3">Connect With Me</h4>

            <p className="mb-3">
              <span className="text-[#FF9900] font-semibold">Facebook: </span>
              <Link
                href="https://www.facebook.com/im.macanjustine"
                target="_blank"
                className="hover:text-[#FF6600]"
              >
                facebook.com/yourprofile
              </Link>
            </p>

            <p className="mb-3">
              <span className="text-[#FF9900] font-semibold">Email: </span>
              <a
                href="mailto:your@email.com"
                className="hover:text-[#FF6600]"
              >
                macanjustinekeith@gmail.com
              </a>
            </p>

            <p className="mb-3">
              <span className="text-[#FF9900] font-semibold">Location: </span>
              Purok Tambis BangBang, Cordova, Cebu
            </p>

            <p className="">
              <span className="text-[#FF9900] font-semibold">Phone: </span>
              +63 954 347 1442
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
