import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenIcon, UserGroupIcon, AcademicCapIcon, BoltIcon } from '@heroicons/react/24/outline'; 

const features = [
  {
    name: 'For Admins',
    description: 'Manage users, create courses, and oversee the entire system.',
    icon: UserGroupIcon,
    color: 'bg-red-500',
  },
  {
    name: 'For Teachers',
    description: 'Upload assignments, grade submissions and engage with students.',
    icon: AcademicCapIcon,
    color: 'bg-green-500',
  },
  {
    name: 'For Students',
    description: 'Enroll in courses, access resources and track progress.',
    icon: BookOpenIcon,
    color: 'bg-yellow-500',
  },
  {
    name: 'Scalable Platform',
    description: 'A modern, secure, and scalable platform built with the latest technologies.',
    icon: BoltIcon,
    color: 'bg-blue-500',
  },
];

const Home = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <main className="relative">
        <div className="mx-auto max-w-7xl w-full pt-16 pb-20 text-center lg:py-48 lg:text-left">
          <div className="px-4 lg:w-1/2 sm:px-8 xl:pr-16">
            <h1 className="text-5xl tracking-tight font-extrabold text-gray-900 sm:text-6xl md:text-7xl">
              <span className="block">A modern platform for</span>
              <span className="block text-blue-600 mt-2">digital learning</span>
            </h1>
            <p className="mt-5 max-w-md mx-auto text-xl text-gray-500 sm:text-2xl md:mt-8 md:max-w-3xl">
              A seamless, secure, and scalable LMS for admins, teachers and students.
            </p>
            <div className="mt-12 sm:flex sm:justify-center lg:justify-start">
              <div className="rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <Link
                  to="/signup"
                  className="w-full flex items-center justify-center px-8 py-4 rounded-xl text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Get started
                </Link>
              </div>
              <div className="mt-4 rounded-xl shadow-lg hover:shadow-xl sm:mt-0 sm:ml-4">
                <Link
                  to="/login"
                  className="w-full flex items-center justify-center px-8 py-4 rounded-xl text-lg font-bold text-blue-600 border border-blue-600 bg-white hover:bg-blue-50 transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="relative w-full h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 lg:h-full">
          <img
            className="absolute inset-0 w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80"
            alt="Learning"
            loading="lazy"
          />
        </div>
      </main>

      {/* Features Section - kept features as requested, removed pricing/generic links */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-lg text-blue-600 font-semibold tracking-wide uppercase">Comprehensive Platform</h2>
            <p className="mt-2 text-4xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              A better way to manage learning
            </p>
            <p className="mt-4 max-w-3xl text-xl text-gray-500 lg:mx-auto">
              Everything you need to create, manage, and deliver engaging online education for every user role.
            </p>
          </div>

          <div className="mt-16">
            <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-x-10 md:gap-y-12">
              {features.map((feature) => (
                <div key={feature.name} className="relative bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl transition-shadow">
                  <dt>
                    <div className={`flex items-center justify-center h-12 w-12 rounded-full ${feature.color} text-white shadow-md`}>
                      <feature.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-xl leading-6 font-bold text-gray-900">{feature.name}</p>
                  </dt>
                  <dd className="mt-2 text-base text-gray-600">{feature.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;