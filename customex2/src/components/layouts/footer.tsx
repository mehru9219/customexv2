"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import { useTranslations } from "next-intl";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tProducts = useTranslations("products");

  const footerLinks = [
    {
      title: tNav("products"),
      links: [
        { name: tProducts("boxes"), href: "/products?type=box" },
        { name: tProducts("toteBags"), href: "/products?type=tote_bag" },
      ],
    },
    {
      title: tNav("dashboard"),
      links: [
        { name: tNav("dashboard"), href: "/dashboard" },
        { name: tNav("orders"), href: "/dashboard/orders" },
        { name: tNav("savedDesigns"), href: "/dashboard/designs" },
      ],
    },
    {
      title: t("contact"),
      links: [
        { name: t("contact"), href: "/contact" },
        { name: t("faq"), href: "/faq" },
      ],
    },
  ];

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <Package className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">BoxTote</span>
            </Link>
            <p className="mt-4 text-sm text-gray-600">
              {tProducts("boxes")} & {tProducts("toteBags")}
            </p>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-gray-900">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-600 hover:text-gray-900"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-gray-200 pt-8">
          <p className="text-center text-sm text-gray-500">
            {t("copyright", { year: currentYear })}
          </p>
        </div>
      </div>
    </footer>
  );
}
