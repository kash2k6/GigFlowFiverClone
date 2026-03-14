"use client"

import { useState } from "react"
import { LandingPage } from "@/components/gigflow/pages/landing"
import { LoginPage } from "@/components/gigflow/pages/login"
import { MarketplacePage } from "@/components/gigflow/pages/marketplace"
import { GigDetailPage } from "@/components/gigflow/pages/gig-detail"
import { OrderCreatePage } from "@/components/gigflow/pages/order-create"
import { OrderTrackPage } from "@/components/gigflow/pages/order-track"
import { MessagesPage } from "@/components/gigflow/pages/messages"
import { GigCreatePage } from "@/components/gigflow/pages/gig-create"
import { AccountPage } from "@/components/gigflow/pages/account"
import { ProfilePage } from "@/components/gigflow/pages/profile"
import { SellerPage } from "@/components/gigflow/pages/seller"

type Page =
  | "cover"
  | "login"
  | "marketplace"
  | "gig"
  | "order-create"
  | "order-track"
  | "messages"
  | "gig-create"
  | "account"
  | "profile"
  | "seller"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>("cover")

  const navigate = (page: string) => {
    // Validate page is one of our known pages, otherwise silently ignore
    const validPages: Page[] = [
      "cover", "login", "marketplace", "gig", "order-create",
      "order-track", "messages", "gig-create", "account", "profile", "seller",
    ]
    if (validPages.includes(page as Page)) {
      setCurrentPage(page as Page)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const props = { onNavigate: navigate }

  return (
    <>
      {currentPage === "cover" && <LandingPage {...props} />}
      {currentPage === "login" && <LoginPage {...props} />}
      {currentPage === "marketplace" && <MarketplacePage {...props} />}
      {currentPage === "gig" && <GigDetailPage {...props} />}
      {currentPage === "order-create" && <OrderCreatePage {...props} />}
      {currentPage === "order-track" && <OrderTrackPage {...props} />}
      {currentPage === "messages" && <MessagesPage {...props} />}
      {currentPage === "gig-create" && <GigCreatePage {...props} />}
      {currentPage === "account" && <AccountPage {...props} />}
      {currentPage === "profile" && <ProfilePage {...props} />}
      {currentPage === "seller" && <SellerPage {...props} />}
    </>
  )
}
