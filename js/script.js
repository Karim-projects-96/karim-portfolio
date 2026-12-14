/* js/script.js - Frontend interactions & 3D animations */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHoverTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 1. Mobile Menu Toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const isOpened = navLinks.classList.contains('active');
            navToggle.innerHTML = isOpened ? '&#10005;' : '&#9776;';
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.innerHTML = '&#9776;';
            });
        });
    }

    // 2. Active Link Highlighting based on current page URL
    const currentPath = window.location.pathname;
    const navAnchors = document.querySelectorAll('.nav-links a');
    let matched = false;

    navAnchors.forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath.includes(href) && href !== 'index.html') {
            link.classList.add('active');
            matched = true;
        } else {
            link.classList.remove('active');
        }
    });

    if (!matched && (currentPath.endsWith('/') || currentPath.includes('index.html'))) {
        const homeLink = document.querySelector('.nav-links a[href="index.html"]');
        if (homeLink) homeLink.classList.add('active');
    }

    // 3. 3D Scroll Reveal Animation using Intersection Observer
    init3DScrollReveal(prefersReducedMotion);

    // 4. Animate Skill Progress Bars when in viewport
    const skillBars = document.querySelectorAll('.skill-progress');
    if (skillBars.length > 0) {
        const skillObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bar = entry.target;
                    const percent = bar.getAttribute('data-percent');
                    bar.style.width = percent + '%';
                    observer.unobserve(bar);
                }
            });
        }, { threshold: 0.1 });

        skillBars.forEach(bar => skillObserver.observe(bar));
    }

    // 5. Image Modal Viewer for Gallery items
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.querySelector('.modal');

    if (modal) {
        const modalImg = modal.querySelector('.modal-img');
        const modalCaption = modal.querySelector('.modal-caption');
        const modalClose = modal.querySelector('.modal-close');

        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const title = item.querySelector('.gallery-title') || img.getAttribute('alt');

                modal.style.display = 'flex';
                modalImg.src = img.src;
                modalCaption.textContent = title ? title.textContent || title : '';
            });
        });

        const closeModal = () => {
            modal.style.display = 'none';
            modalImg.src = '';
            modalCaption.textContent = '';
        };

        if (modalClose) modalClose.addEventListener('click', closeModal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') closeModal();
        });
    }

    // 6. 3D Interactive Effects (Canvas backdrop, Hero 3D Stage, Card Tilt)
    init3DBackground(prefersReducedMotion);
    init3DHeroStage(prefersReducedMotion, supportsHoverTilt);
    init3DTiltCards(prefersReducedMotion, supportsHoverTilt);
});

/**
 * Applies staggered 3D perspective entrance animations on scroll.
 */
function init3DScrollReveal(prefersReducedMotion) {
    const revealElements = document.querySelectorAll('.glass-panel, .section-header, .hero-content, .hero-visual');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add('is-visible');
            observer.unobserve(el);

            setTimeout(() => {
                el.classList.remove('reveal-3d', 'is-visible');
                el.style.transitionDelay = '';
            }, 800);
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((el, index) => {
        el.classList.add('reveal-3d');
        if (el.classList.contains('project-card') || el.classList.contains('certificate-card') || el.classList.contains('gallery-item')) {
            el.style.transitionDelay = `${(index % 3) * 85}ms`;
        }
        revealObserver.observe(el);
    });
}

/**
 * Wraps the hero profile container in a 3D floating stage with dual orbital rings.
 */
function init3DHeroStage(prefersReducedMotion, supportsHoverTilt) {
    const heroVisual = document.querySelector('.hero-visual');
    const profileContainer = document.querySelector('.profile-img-container');
    if (!heroVisual || !profileContainer) return;

    const stage = document.createElement('div');
    stage.className = 'hero-3d-stage';

    const ring1 = document.createElement('div');
    ring1.className = 'orbit-ring orbit-ring-1';
    ring1.setAttribute('aria-hidden', 'true');

    const ring2 = document.createElement('div');
    ring2.className = 'orbit-ring orbit-ring-2';
    ring2.setAttribute('aria-hidden', 'true');

    heroVisual.insertBefore(stage, profileContainer);
    stage.appendChild(ring1);
    stage.appendChild(ring2);
    stage.appendChild(profileContainer);

    if (prefersReducedMotion || !supportsHoverTilt) return;

    const heroSection = document.querySelector('.hero-section');
    const heroContent = document.querySelector('.hero-content');
    if (!heroSection) return;

    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

        stage.style.animation = 'none';
        stage.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 12}deg) translateZ(18px)`;
        if (heroContent) {
            heroContent.style.transform = `translate3d(${-nx * 8}px, ${-ny * 6}px, 0)`;
        }
    });

    heroSection.addEventListener('mouseleave', () => {
        stage.style.transform = '';
        stage.style.animation = '';
        if (heroContent) {
            heroContent.style.transform = '';
        }
    });
}

/**
 * Adds interactive 3D perspective tilt and cursor-tracked holographic glare to cards.
 */
function init3DTiltCards(prefersReducedMotion, supportsHoverTilt) {
    if (prefersReducedMotion || !supportsHoverTilt) return;

    const cards = document.querySelectorAll('.project-card, .certificate-card, .gallery-item, .glass-panel');

    cards.forEach((card) => {
        if (card.querySelector('form, input, textarea')) return;

        card.classList.add('tilt-3d');

        if (!card.querySelector('.tilt-glare')) {
            const glare = document.createElement('div');
            glare.className = 'tilt-glare';
            glare.setAttribute('aria-hidden', 'true');
            card.appendChild(glare);
        }

        const isCompactCard = card.classList.contains('project-card')
            || card.classList.contains('certificate-card')
            || card.classList.contains('gallery-item');
        const maxTilt = isCompactCard ? 10 : 4;
        const liftZ = isCompactCard ? 10 : 4;

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;

            const rotateY = (px - 0.5) * (maxTilt * 2);
            const rotateX = (0.5 - py) * (maxTilt * 2);

            card.classList.add('is-tilting');
            card.style.setProperty('--mouse-x', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--mouse-y', `${(py * 100).toFixed(1)}%`);
            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(${liftZ}px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('is-tilting');
            card.style.transform = '';
        });
    });
}

/**
 * Renders a 3D wireframe icosahedron and depth-sorted cyber particle constellation.
 */
function init3DBackground(prefersReducedMotion) {
    const canvas = document.createElement('canvas');
    canvas.id = 'bg-3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;

    // Golden ratio icosahedron vertices + edges
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(([x, y, z]) => {
        const len = Math.hypot(x, y, z);
        return { x: x / len, y: y / len, z: z / len };
    });

    const icoEdges = [];
    for (let i = 0; i < rawVerts.length; i++) {
        for (let j = i + 1; j < rawVerts.length; j++) {
            const dist = Math.hypot(
                rawVerts[i].x - rawVerts[j].x,
                rawVerts[i].y - rawVerts[j].y,
                rawVerts[i].z - rawVerts[j].z
            );
            if (dist < 1.15) icoEdges.push([i, j]);
        }
    }

    // 3D particle cloud
    const particleCount = window.innerWidth < 768 ? 38 : 72;
    const particles = Array.from({ length: particleCount }, () => ({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 900,
        z: Math.random() * 900 + 100,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        vz: (Math.random() - 0.5) * 0.5,
        hue: Math.random() > 0.45 ? '124, 77, 255' : '0, 229, 255',
        size: Math.random() * 2 + 1.2
    }));

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function rotate3D(p, ax, ay, az) {
        // Rotate around X
        let y1 = p.y * Math.cos(ax) - p.z * Math.sin(ax);
        let z1 = p.y * Math.sin(ax) + p.z * Math.cos(ax);
        // Rotate around Y
        let x2 = p.x * Math.cos(ay) + z1 * Math.sin(ay);
        let z2 = -p.x * Math.sin(ay) + z1 * Math.cos(ay);
        // Rotate around Z
        let x3 = x2 * Math.cos(az) - y1 * Math.sin(az);
        let y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
        return { x: x3, y: y3, z: z2 };
    }

    let time = 0;

    function renderFrame() {
        ctx.clearRect(0, 0, width, height);

        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;

        const fov = 560;
        const cx = width * 0.5;
        const cy = height * 0.5;

        // 1. Update & project 3D particles
        const projectedParticles = [];
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (!prefersReducedMotion) {
                p.x += p.vx;
                p.y += p.vy;
                p.z += p.vz;

                if (p.x > 750) p.x = -750;
                if (p.x < -750) p.x = 750;
                if (p.y > 500) p.y = -500;
                if (p.y < -500) p.y = 500;
                if (p.z > 1050) p.z = 120;
                if (p.z < 120) p.z = 1050;
            }

            const camX = p.x + pointer.x * 55;
            const camY = p.y + pointer.y * 40 - scrollProgress * 120;
            const scale = fov / (fov + p.z);
            const sx = cx + camX * scale;
            const sy = cy + camY * scale;
            const alpha = Math.max(0.08, Math.min(0.65, (1 - p.z / 1100) * 0.75));

            projectedParticles.push({ sx, sy, scale, alpha, hue: p.hue, size: p.size, z: p.z });
        }

        // Draw 3D constellation links
        for (let i = 0; i < projectedParticles.length; i++) {
            const a = projectedParticles[i];
            for (let j = i + 1; j < projectedParticles.length; j++) {
                const b = projectedParticles[j];
                const dist2d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
                if (dist2d < 135 && Math.abs(a.z - b.z) < 280) {
                    const lineAlpha = (1 - dist2d / 135) * 0.14;
                    ctx.strokeStyle = `rgba(124, 77, 255, ${lineAlpha.toFixed(3)})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(a.sx, a.sy);
                    ctx.lineTo(b.sx, b.sy);
                    ctx.stroke();
                }
            }
        }

        // Draw particle dots
        for (let i = 0; i < projectedParticles.length; i++) {
            const p = projectedParticles[i];
            ctx.fillStyle = `rgba(${p.hue}, ${p.alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, p.size * p.scale, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Render rotating 3D cybersecurity wireframe icosahedron
        const icoRadius = Math.min(width, height) * (width < 768 ? 0.24 : 0.22);
        const icoCenterX = width < 768 ? width * 0.5 : width * 0.76;
        const icoCenterY = height * 0.44 - scrollProgress * 60;
        const ax = time * 0.35 + pointer.y * 0.45 + scrollProgress * 1.4;
        const ay = time * 0.5 + pointer.x * 0.55;
        const az = time * 0.2;

        const transformed = rawVerts.map((v) => {
            const r = rotate3D(v, ax, ay, az);
            const depth = r.z * icoRadius + 460;
            const scale = fov / (fov + depth);
            return {
                sx: icoCenterX + r.x * icoRadius * scale,
                sy: icoCenterY + r.y * icoRadius * scale,
                z: r.z
            };
        });

        icoEdges.forEach(([i, j]) => {
            const a = transformed[i];
            const b = transformed[j];
            const depthMix = ((a.z + b.z) * 0.5 + 1) * 0.5;
            const edgeAlpha = 0.08 + depthMix * 0.16;
            ctx.strokeStyle = depthMix > 0.5
                ? `rgba(0, 229, 255, ${edgeAlpha.toFixed(3)})`
                : `rgba(124, 77, 255, ${edgeAlpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
        });

        transformed.forEach((v) => {
            const alpha = 0.15 + ((v.z + 1) * 0.5) * 0.3;
            ctx.fillStyle = `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(v.sx, v.sy, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        if (!prefersReducedMotion) {
            time += 0.008;
            rafId = requestAnimationFrame(renderFrame);
        }
    }

    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', (e) => {
        pointer.targetX = (e.clientX / width - 0.5) * 2;
        pointer.targetY = (e.clientY / height - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('scroll', () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgress = window.scrollY / maxScroll;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden && !prefersReducedMotion && !rafId) {
            rafId = requestAnimationFrame(renderFrame);
        }
    });

    renderFrame();
}
