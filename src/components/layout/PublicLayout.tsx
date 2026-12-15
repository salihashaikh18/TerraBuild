import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
export default function PublicLayout(){const {pathname}=useLocation();const reduced=useReducedMotion();useEffect(()=>{window.scrollTo({top:0,behavior:'instant' as ScrollBehavior});},[pathname]);return <><Header/><motion.main key={pathname} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.2}}><Outlet/></motion.main><Footer/></>;}
