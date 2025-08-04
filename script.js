    document.addEventListener('DOMContentLoaded', function() {
            const preloader = document.querySelector('.preloader');
            gsap.registerPlugin(ScrollTrigger);

            window.addEventListener('load', () => {
                gsap.to(preloader, {
                    opacity: 0, 
                    visibility: 'hidden', 
                    duration: 0.8, 
                    ease: 'power2.inOut',
                    onComplete: () => {
                        document.body.style.visibility = 'visible';
                        gsap.from("body", {opacity:0, duration:0.5});
                        initAnimations();
                    }
                });
            });
            
            function initAnimations() {
                const header = document.getElementById('header');
                window.addEventListener('scroll', () => {
                    if (window.scrollY > 50) {
                        header.classList.add('scrolled');
                    } else {
                        header.classList.remove('scrolled');
                    }
                });

                const navToggle = document.getElementById('navToggle');
                const navLinksContainer = document.getElementById('navLinks');
                navToggle.addEventListener('click', () => {
                    navLinksContainer.classList.toggle('active');
                    navToggle.classList.toggle('open');
                });

                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    link.addEventListener('click', (e) => {
                        if (navLinksContainer.classList.contains('active')) {
                            navLinksContainer.classList.remove('active');
                            navToggle.classList.remove('open');
                        }
                        navLinks.forEach(l => l.classList.remove('active'));
                        link.classList.add('active');
                        
                        const targetId = link.getAttribute('href');
                        const targetElement = document.querySelector(targetId);
                        if (targetElement) {
                            e.preventDefault();
                            gsap.to(window, {duration: 1, scrollTo: {y: targetId, offsetY:70}, ease: "power2.inOut"});
                        }
                    });
                });
                
                function updateActiveNavLink() {
                    let ScollTop = window.pageYOffset || document.documentElement.scrollTop;
                    navLinks.forEach(link => {
                        let section = document.querySelector(link.getAttribute('href'));
                        if (section.offsetTop <= ScollTop + 100 && section.offsetTop + section.offsetHeight > ScollTop + 100) {
                            link.classList.add('active');
                        } else {
                            link.classList.remove('active');
                        }
                    });
                }
                updateActiveNavLink();
                window.addEventListener('scroll', updateActiveNavLink);


                const starfieldCanvas = document.querySelector('.starfield-canvas');
                if (starfieldCanvas) {
                    const ctx = starfieldCanvas.getContext('2d');
                    let stars = [];
                    const numStars = Math.min(200, Math.floor(window.innerWidth / 8));

                    function setStarCanvasSize() {
                        starfieldCanvas.width = window.innerWidth;
                        starfieldCanvas.height = starfieldCanvas.closest('.hero').offsetHeight;
                    }
                    setStarCanvasSize();

                    class Star {
                        constructor() {
                            this.x = Math.random() * starfieldCanvas.width;
                            this.y = Math.random() * starfieldCanvas.height;
                            this.z = Math.random() * starfieldCanvas.width; 
                            this.size = Math.random() * 1.5 + 0.5;
                            this.opacity = Math.random() * 0.5 + 0.2;
                        }
                        update() {
                            this.z -= 1;
                            if (this.z <= 0) {
                                this.z = starfieldCanvas.width;
                                this.x = Math.random() * starfieldCanvas.width;
                                this.y = Math.random() * starfieldCanvas.height;
                            }
                        }
                        draw() {
                            const x = (this.x - starfieldCanvas.width / 2) * (starfieldCanvas.width / this.z) + starfieldCanvas.width / 2;
                            const y = (this.y - starfieldCanvas.height / 2) * (starfieldCanvas.width / this.z) + starfieldCanvas.height / 2;
                            const radius = this.size * (starfieldCanvas.width / this.z);
                            
                            if (x > 0 && x < starfieldCanvas.width && y > 0 && y < starfieldCanvas.height) {
                                ctx.beginPath();
                                ctx.arc(x, y, radius, 0, Math.PI * 2);
                                ctx.fillStyle = `rgba(230, 195, 127, ${this.opacity * (1 - this.z / starfieldCanvas.width)})`;
                                ctx.fill();
                            }
                        }
                    }
                    function initStars() {
                        stars = [];
                        for (let i = 0; i < numStars; i++) {
                            stars.push(new Star());
                        }
                    }
                    initStars();

                    function animateStars() {
                        ctx.clearRect(0, 0, starfieldCanvas.width, starfieldCanvas.height);
                        stars.forEach(star => {
                            star.update();
                            star.draw();
                        });
                        requestAnimationFrame(animateStars);
                    }
                    animateStars();
                    
                    window.addEventListener('resize', () => {
                        setStarCanvasSize();
                        initStars();
                    });
                }

                gsap.set(".anim-hero-el", { autoAlpha: 0, y: 70, rotationX: -20 });
                gsap.set(".watch-main-image, .watch-detail-layer", { autoAlpha: 0, scale: 0.6, rotationY: -100, z:-100 });
                gsap.set(".watch-reflection", { autoAlpha: 0, scale: 0.6 });
                gsap.set(".anim-hero-deco", { autoAlpha: 0, scale: 0, rotationZ:45 });

                const heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });
                heroTl.to(".anim-hero-el", {
                    autoAlpha: 1, y: 0, rotationX: 0, duration: 1.5, stagger: 0.25
                }, 0.5)
                .to([".watch-main-image", ".watch-detail-layer"], {
                    autoAlpha: 1, scale: 1, rotationY: 0, z:0, duration: 2, ease: "elastic.out(1, 0.5)"
                }, 0.8)
                .to(".watch-reflection", {
                    autoAlpha: 0.3, scale: 1, duration: 2, ease: "elastic.out(1, 0.5)"
                }, 0.9)
                .to(".anim-hero-deco", {
                    autoAlpha: 1, scale: 1, rotationZ:0, duration: 1.5, stagger: { each: 0.1, from: "random" }
                }, 1.2);
                
                const heroScene = document.querySelector('.hero');
                const heroElementsToParallax = heroScene.querySelectorAll('[data-depth]');

                if(heroScene && window.innerWidth > 992) {
                    heroScene.addEventListener('mousemove', (e) => {
                        const rect = heroScene.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const centerX = rect.width / 2;
                        const centerY = rect.height / 2;
                        const deltaX = (x - centerX) / centerX;
                        const deltaY = (y - centerY) / centerY;

                        gsap.to(".hero-content-wrapper", {
                            duration: 1.5, rotationY: deltaX * 7, rotationX: -deltaY * 7, ease: "power2.out"
                        });
                         gsap.to(".hero-text", {
                            duration: 1.8, x: -deltaX * 30, y: -deltaY * 30, rotationY: deltaX * 3, rotationX: -deltaY * 3, ease: "power2.out"
                        });
                        gsap.to(".hero-watch-display", {
                            duration: 1.8, x: deltaX * 35, y: deltaY * 35, rotationY: deltaX * 5, rotationX: -deltaY * 5, ease: "power2.out"
                        });

                        heroElementsToParallax.forEach(el => {
                            const depth = parseFloat(el.dataset.depth) || 0.05;
                            const resistance = 50; 
                            gsap.to(el, {
                                duration: 1,
                                x: -deltaX * resistance * depth,
                                y: -deltaY * resistance * depth,
                                rotationY: deltaX * resistance * depth * 0.1,
                                rotationX: -deltaY * resistance * depth * 0.1,
                                ease: "power1.out"
                            });
                        });
                    });
                    
                    heroScene.addEventListener('mouseleave', () => {
                        gsap.to([".hero-content-wrapper",".hero-text", ".hero-watch-display", ...heroElementsToParallax], {
                            duration: 1.5, rotationY: 0, rotationX: 0, x:0, y:0, ease: "elastic.out(1, 0.6)"
                        });
                    });
                }

                const scrollRevealElements = document.querySelectorAll(".anim-scroll-reveal");
                scrollRevealElements.forEach((el) => {
                    let animProps = { autoAlpha: 0, y: 60, rotationX: -10 };
                    if (el.classList.contains('watch-card') || el.classList.contains('feature-item-card')) {
                         animProps = { autoAlpha: 0, y: 70, scale: 0.9, rotationX: -15 };
                    }
                    if (el.classList.contains('about-image-container')) {
                        animProps = { autoAlpha: 0, x: 50, scale: 0.9 };
                    }
                     if (el.classList.contains('about-text-content')) {
                        animProps = { autoAlpha: 0, x: -50, opacity:0 };
                    }


                    gsap.fromTo(el, animProps, {
                        autoAlpha: 1, y: 0, x:0, scale:1, rotationX: 0, opacity:1,
                        duration: 1,
                        ease: "expo.out",
                        scrollTrigger: {
                            trigger: el,
                            start: "top 88%",
                            toggleActions: "play none none none",
                        }
                    });
                });
                
                document.querySelectorAll('.about-content-wrapper [data-parallax-speed]').forEach(el => {
                    const speed = parseFloat(el.dataset.parallaxSpeed) * 100;
                     ScrollTrigger.create({
                        trigger: el,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 1.5,
                        onUpdate: self => {
                            gsap.to(el, { y: self.progress * speed, ease: "none" });
                        }
                    });
                });

                document.getElementById('currentYear').textContent = new Date().getFullYear();

                const contactForm = document.querySelector('.contact-form');
                if (contactForm) {
                    contactForm.addEventListener('submit', function(e) {
                        e.preventDefault();
                        const btn = contactForm.querySelector('.btn');
                        const originalText = btn.textContent;
                        btn.innerHTML = '<span class="loader-ring" style="width:20px;height:20px;border-width:3px;display:inline-block;vertical-align:middle;margin-right:5px;"></span> Sending...';
                        btn.disabled = true;

                        setTimeout(() => {
                            alert('Inquiry Sent! (This is a demonstration)');
                            contactForm.reset();
                            btn.textContent = originalText;
                            btn.disabled = false;
                        }, 2000);
                    });
                }
            }
        });