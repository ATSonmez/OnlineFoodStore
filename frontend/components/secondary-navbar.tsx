'use client'

import Link from "next/link"
import { ExternalLink } from "lucide-react"

type MenuItem = {
  name: string;
  href: string;
  external?: boolean;
}

type SecondaryNavbarProps = {
  menuItems: MenuItem[];
}

export function SecondaryNavbarComponent({ menuItems }: SecondaryNavbarProps) {
  return (
    <nav className="bg-gray-100 border-t border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="flex flex-wrap justify-between -mb-px">
          {menuItems.map((item, index) => (
            <li key={index} className="mr-2">
              <Link
                href={item.href}
                className="inline-flex items-center px-1 py-4 text-sm font-medium text-green-800 border-b-2 border-transparent hover:border-green-800"
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
              >
                {item.name}
                {item.external && (
                  <ExternalLink className="ml-1" size={14} />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export type {MenuItem}