import React, { useState, useEffect } from 'react';
import { Facebook, Instagram, Github, Mail, Phone, MapPin, ArrowUp, Heart, Youtube } from 'lucide-react';
import { Button } from '..';
import { 
    EnhancedHeading4, 
    EnhancedBodyText, 
    EnhancedCaption,
    AdvancedLink,
    TextGradient,
    TextWithIcon
} from './AdvancedTypography';
import { useTheme } from '../../../hooks/useTheme';
import src from '../../../Assets/Images/logo.png';
import { Logo } from '..';

interface FooterLink {
    label: string;
    href: string;
}

interface FooterSection {
    title: string;
    links: FooterLink[];
}

const footerSections: FooterSection[] = [
    {
        title: 'Company',
        links: [
            { label: 'About', href: '/about' },
            { label: 'Features', href: '/features' },
            { label: 'Works', href: '/works' },
            { label: 'Career', href: '/career' },
        ],
    },
    {
        title: 'Help',
        links: [
            { label: 'Customer Support', href: '/support' },
            { label: 'Delivery Details', href: '/delivery' },
            { label: 'Terms & Conditions', href: '/terms' },
            { label: 'Privacy Policy', href: '/privacy' },
        ],
    },
    {
        title: 'Resources',
        links: [
            { label: 'Free eBooks', href: '/ebooks' },
            { label: 'Development Tutorial', href: '/tutorials' },
            { label: 'How to - Blog', href: '/blog' },
            { label: 'YouTube Playlist', href: '/youtube' },
        ],
    },
    // {
    //     title: 'Extra Links',
    //     links: [
    //         { label: 'Customer Support', href: '/support' },
    //         { label: 'Delivery Details', href: '/delivery' },
    //         { label: 'Terms & Conditions', href: '/terms' },
    //         { label: 'Privacy Policy', href: '/privacy' },
    //     ],
    // },
];

const socialLinks = [
    { icon: Youtube, href: 'https://www.youtube.com/@chalkandduster_kbb', label: 'Youtube' },
    { icon: Facebook, href: 'https://www.youtube.com/@codewithpritee', label: 'Facebook' },
    { icon: Instagram, href: 'https://www.instagram.com/chalkandduster_kbb?igsh=M2FvcG54am5lOGlk', label: 'Instagram' },
    { icon: Github, href: 'https://github.com/MsPritee', label: 'GitHub' },
];

const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();
    const [isVisible, setIsVisible] = useState(false);
    const { getColor } = useTheme();

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY > 200);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Check initial position

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <footer className="bg-surface dark:bg-gray-900 border-t border-border dark:border-gray-700 relative overflow-hidden transition-colors duration-300">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }} />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Main Footer Content */}
                <div className="py-16 relative">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
                        {/* Brand Section - Takes 2 columns on large screens */}
                        <div className="lg:col-span-2 space-y-6 animate-fade-in">
                            {/* Logo with animation */}
                            <div className="flex items-center space-x-3 group">
                                <div className="flex-shrink-0">
                                    <Logo
                                        src={src}
                                        alt="Chalk and Duster Logo"
                                        title="Chalk and Duster"
                                        subtitle="Learn with Fun"
                                        neonBorder={true}
                                    />
                                </div>
                                
                            </div>

                            {/* Description with better typography */}
                            <EnhancedBodyText 
                                size="lg" 
                                leading="relaxed"
                                color="text-secondary"
                                animate={true}
                                className="max-w-md"
                            >
                                Making mathematics accessible and enjoyable for everyone through innovative teaching methods and comprehensive learning resources.
                            </EnhancedBodyText>

                            {/* CTA Button with hover effects */}
                            <div className="relative">
                                <Button
                                    variant="primary"
                                    icon={Mail}
                                    iconPosition="left"
                                    onClick={() => console.log('Start chat clicked')}
                                >
                                    Start Live Chat
                                </Button>
                            </div>

                            {/* Contact Info with icons */}
                            {/* <div className="space-y-3 pt-4">
                                <div className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 cursor-pointer group">
                                    <IconWrapper icon={Phone} size="sm" className="mr-3 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    <BodyText size="sm">+1 (555) 123-4567</BodyText>
                                </div>
                                <div className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 cursor-pointer group">
                                    <IconWrapper icon={Mail} size="sm" className="mr-3 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    <BodyText size="sm">support@postcrafts.com</BodyText>
                                </div>
                                <div className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 cursor-pointer group">
                                    <IconWrapper icon={MapPin} size="sm" className="mr-3 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    <BodyText size="sm">123 Education Street, Learning City, LC 12345</BodyText>
                                </div>
                            </div> */}
                        </div>

                        {/* Footer Links Sections with animations */}
                        {footerSections.map((section, index) => (
                            <div
                                key={index}
                                className="space-y-4 animate-slide-up"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <EnhancedHeading4 
                                    className="tracking-tight border-b border-border dark:border-gray-600 pb-2 text-text"
                                    animate={true}
                                >
                                    {section.title}
                                </EnhancedHeading4>
                                <ul className="space-y-3">
                                    {section.links.map((link, linkIndex) => (
                                        <li key={linkIndex}>
                                            <AdvancedLink
                                                href={link.href}
                                                variant="secondary"
                                            >
                                                {link.label}
                                            </AdvancedLink>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Section with enhanced styling */}
                <div className="border-t border-border dark:border-gray-700 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        {/* Copyright with gradient text */}
                        <div className="text-center md:text-left">
                            <EnhancedCaption 
                                className="bg-gradient-to-r from-text-secondary to-text-muted bg-clip-text text-transparent"
                            >
                                © Copyright {currentYear}, All Rights Reserved by Chalk and Duster
                            </EnhancedCaption>
                        </div>

                        {/* Social Links with enhanced hover effects */}
                        <div className="flex items-center space-x-3">
                            {socialLinks.map((social, index) => {
                                const Icon = social.icon;
                                return (
                                    <a
                                        key={index}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className="group relative"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-text-secondary hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 hover:scale-110 hover:shadow-theme-md">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div className="absolute inset-0 rounded-full bg-blue-600 opacity-0 group-hover:opacity-20 transition-opacity duration-300 animate-ping" />
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Additional Bottom Bar */}
                <div className="border-t border-gray-100 dark:border-gray-800 py-4">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                        {/* <div className="flex items-center space-x-4 text-xs">
                            <LinkSecondary href="/accessibility" className="hover:text-primary transition-colors">
                                Accessibility
                            </LinkSecondary>
                            <span className="text-gray-300">•</span>
                            <LinkSecondary href="/cookies" className="hover:text-primary transition-colors">
                                Cookie Policy
                            </LinkSecondary>
                            <span className="text-gray-300">•</span>
                            <LinkSecondary href="/sitemap" className="hover:text-primary transition-colors">
                                Sitemap
                            </LinkSecondary>
                        </div> */}
                        <div className="flex items-center space-x-2 text-xs text-text-secondary dark:text-gray-400">
                            <span>Made with</span>
                            <Heart className="w-3 h-3 text-red-500 animate-pulse" />
                            <span>by Chalk and Duster Team</span>
                        </div>
                    </div>
                </div>

                {/* Scroll to top button */}
                {isVisible && (
                    <button
                        onClick={scrollToTop}
                        className="fixed bottom-6 right-6 w-12 h-12 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 flex items-center justify-center group z-50 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        style={{
                            background: `linear-gradient(135deg, ${getColor('primary')} 0%, ${getColor('accent')} 100%)`,
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = `linear-gradient(135deg, ${getColor('accent')} 0%, ${getColor('primary')} 100%)`;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = `linear-gradient(135deg, ${getColor('primary')} 0%, ${getColor('accent')} 100%)`;
                        }}
                        aria-label="Scroll to top"
                    >
                        <ArrowUp className="w-5 h-5 group-hover:-translate-y-1 transition-transform duration-300" />
                    </button>
                )}
            </div>
        </footer>
    );
};

export default Footer;
