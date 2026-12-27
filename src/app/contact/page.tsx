import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Contact Us — FÉROCE',
  description: 'Get in touch with FÉROCE. Email, Instagram DM, or send us a message. We respond within 24 hours.',
  alternates: { canonical: 'https://www.ferocefashionff.com/contact' },
}
import { ScrollReveal } from '@/components/ScrollReveal'
import { getStoreSettings } from '@/lib/store-settings'

export default async function ContactPage() {
  const s = await getStoreSettings()
  return (
    <>
      {/* Hero */}
      <section className="relative h-[40vh] min-h-[300px] md:h-[50vh] overflow-hidden">
        <img src="/images/about-hero.jpg" alt="Féroce" className="absolute inset-0 h-full w-full object-cover object-center" style={{ objectPosition: '50% 70%' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/40 to-navy/20" />
        <div className="relative z-10 flex h-full items-end px-5 pb-10 md:items-center md:pb-0 md:px-12 lg:px-16">
          <div className="mx-auto max-w-7xl w-full">
            <p className="label mb-3 text-gold">Get in Touch</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-white">Contact Us</h1>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="bg-cream dark:bg-[#070C1B] py-16 md:py-24">
        <div className="mx-auto max-w-5xl px-5 md:px-8">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16">
            {/* Left - Contact Info */}
            <div>
              <ScrollReveal>
                <p className="label mb-4 text-gold">Reach Out</p>
                <h2 className="font-serif text-2xl md:text-3xl font-semibold text-navy dark:text-[#F4F1EA] mb-6">We would love to hear from you.</h2>
                <p className="text-sm text-navy/60 dark:text-[#F4F1EA]/65 leading-relaxed mb-10">Whether you have a question about an order, need styling advice, or want to collaborate — we are here. DM us on Instagram for the fastest response.</p>

                <div className="space-y-8">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center border border-gold/40 text-gold">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans uppercase tracking-[0.15em] text-navy/40 dark:text-[#F4F1EA]/45 mb-1">Email</p>
                      <a href={`mailto:${s.contact_email}`} className="text-sm text-navy dark:text-[#F4F1EA] font-medium hover:text-gold transition-colors">{s.contact_email}</a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center border border-gold/40 text-gold">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="5" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans uppercase tracking-[0.15em] text-navy/40 dark:text-[#F4F1EA]/45 mb-1">Instagram</p>
                      <a href="https://www.instagram.com/ferocefashion_ff" target="_blank" rel="noopener noreferrer" className="text-sm text-navy dark:text-[#F4F1EA] font-medium hover:text-gold transition-colors">{s.instagram_handle}</a>
                      <p className="text-[10px] text-navy/40 dark:text-[#F4F1EA]/45 mt-0.5">DM for purchase</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center border border-gold/40 text-gold">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 0010.86 4.48V13.2a8.19 8.19 0 005.58 2.17V12a4.85 4.85 0 01-5.58-2.71V6.69h5.58z" /></svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans uppercase tracking-[0.15em] text-navy/40 dark:text-[#F4F1EA]/45 mb-1">TikTok</p>
                      <a href="https://www.tiktok.com/@ferocefashion_ff" target="_blank" rel="noopener noreferrer" className="text-sm text-navy dark:text-[#F4F1EA] font-medium hover:text-gold transition-colors">@ferocefashion_ff</a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center border border-gold/40 text-gold">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans uppercase tracking-[0.15em] text-navy/40 dark:text-[#F4F1EA]/45 mb-1">Shipping</p>
                      <p className="text-sm text-navy dark:text-[#F4F1EA] font-medium">International Shipping Available</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Right - Contact Form */}
            <div>
              <ScrollReveal delay={150}>
                <div className="bg-white dark:bg-[#111A36] border border-line dark:border-white/10 p-8 md:p-10">
                  <h3 className="font-serif text-xl font-semibold text-navy dark:text-[#F4F1EA] mb-2">Send Us a Message</h3>
                  <p className="text-xs text-navy/40 dark:text-[#F4F1EA]/45 mb-6">We typically respond within 24 hours.</p>

                  <form className="space-y-4" action="mailto:Ferocefashionff@gmail.com?subject=Inquiry%20from%20F%C3%A9roce%20Website">
                    <div>
                      <label className="block text-[11px] font-sans uppercase tracking-[0.08em] text-navy/60 dark:text-[#F4F1EA]/65 mb-1.5">Name</label>
                      <input type="text" placeholder="Your name" className="w-full border border-[#d1cec7] dark:border-white/15 bg-white dark:bg-[#0A1128] px-4 text-[16px] font-sans text-navy dark:text-[#F4F1EA] placeholder:text-[#8a857c]/60 dark:placeholder:text-[#F4F1EA]/40 min-h-[48px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition-all duration-150" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-sans uppercase tracking-[0.08em] text-navy/60 dark:text-[#F4F1EA]/65 mb-1.5">Email</label>
                      <input type="email" placeholder="you@example.com" className="w-full border border-[#d1cec7] dark:border-white/15 bg-white dark:bg-[#0A1128] px-4 text-[16px] font-sans text-navy dark:text-[#F4F1EA] placeholder:text-[#8a857c]/60 dark:placeholder:text-[#F4F1EA]/40 min-h-[48px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition-all duration-150" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-sans uppercase tracking-[0.08em] text-navy/60 dark:text-[#F4F1EA]/65 mb-1.5">Subject</label>
                      <select className="w-full border border-[#d1cec7] dark:border-white/15 bg-white dark:bg-[#0A1128] px-4 text-[16px] font-sans text-navy dark:text-[#F4F1EA] min-h-[48px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition-all duration-150 appearance-none">
                        <option>General Inquiry</option>
                        <option>Order Support</option>
                        <option>Styling Advice</option>
                        <option>Collaboration</option>
                        <option>Press</option>
                      </select>
                    </div>
                    <div>
                                            <label className="block text-[11px] font-sans uppercase tracking-[0.08em] text-navy/60 dark:text-[#F4F1EA]/65 mb-1.5">Message</label>
                      <textarea rows={5} placeholder="Tell us how we can help..." className="w-full border border-[#d1cec7] dark:border-white/15 bg-white dark:bg-[#0A1128] px-4 py-3 text-[16px] font-sans text-navy dark:text-[#F4F1EA] placeholder:text-[#8a857c]/60 dark:placeholder:text-[#F4F1EA]/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition-all duration-150 resize-none" />
                    </div>
                    <button type="submit" className="w-full btn-primary dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] py-4 min-h-[48px] text-center">Send Message</button>
                  </form>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white dark:bg-[#0A1128] py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-5 md:px-8 text-center">
          <ScrollReveal>
            <p className="label mb-3 text-gold">Common Questions</p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-navy dark:text-[#F4F1EA] mb-10">Frequently Asked</h2>
            <div className="space-y-4 text-left">
              {[{q:"How long does shipping take?",a:"Standard shipping is complimentary on every US bag order (5-7 business days). Express upgrades and international shipping are available at checkout."},{q:"What is your return policy?",a:s.policy_notice_body},{q:"How do I care for my bag?",a:"Store in the included dust bag. Avoid prolonged sun exposure. Clean with a soft, dry cloth. Condition leather every 3-6 months."},{q:"Can I purchase via DM?",a:`Yes - DM us on Instagram ${s.instagram_handle} for direct purchase options.`}].map((faq,i)=>(
                <div key={i} className="border border-line dark:border-white/10 dark:bg-[#111A36] p-5 md:p-6">
                  <h3 className="font-serif text-sm font-semibold text-navy dark:text-[#F4F1EA] mb-2">{faq.q}</h3>
                  <p className="text-xs text-navy/50 dark:text-[#F4F1EA]/55 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  )
}