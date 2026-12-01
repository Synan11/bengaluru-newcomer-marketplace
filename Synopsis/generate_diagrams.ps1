Add-Type -AssemblyName System.Drawing

function Create-ArchitectureDiagram($outputPath) {
    $width = 1200
    $height = 700
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([System.Drawing.Color]::FromArgb(248, 250, 252))

    $fontTitle = New-Object System.Drawing.Font("Arial", [float]14, [System.Drawing.FontStyle]::Bold)
    $fontHeader = New-Object System.Drawing.Font("Arial", [float]11, [System.Drawing.FontStyle]::Bold)
    $fontBody = New-Object System.Drawing.Font("Arial", [float]9, [System.Drawing.FontStyle]::Regular)
    $fontSmall = New-Object System.Drawing.Font("Arial", [float]8, [System.Drawing.FontStyle]::Regular)

    $brushTextDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))
    $brushTextLight = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 255))
    $brushTextMuted = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(100, 116, 139))
    $penBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(203, 213, 225), [float]1.5)
    $penArrow = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(37, 99, 235), [float]2.5)
    $penArrow.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap([float]6, [float]6)

    # Draw Title
    $g.DrawString("Bengaluru Newcomer Marketplace - System Architecture", $fontTitle, $brushTextDark, [float]30, [float]25)
    $g.DrawString("Decoupled Three-Tier Architecture for Newcomer and Local Expert Modules", $fontBody, $brushTextMuted, [float]30, [float]52)

    # 1. CLIENT TIER (Left)
    $rectClient = New-Object System.Drawing.Rectangle 40, 90, 320, 570
    $brushClientBg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(239, 246, 255))
    $g.FillRectangle($brushClientBg, $rectClient)
    $g.DrawRectangle($penBorder, $rectClient)
    
    $g.DrawString("CLIENT PRESENTATION TIER", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), [float]60, [float]110)
    $g.DrawString("React Native + Expo Mobile Application", $fontSmall, $brushTextMuted, [float]60, [float]130)

    # Box 1: Newcomer Experience
    $rectNewcomer = New-Object System.Drawing.Rectangle 60, 160, 280, 220
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rectNewcomer)
    $g.DrawRectangle($penBorder, $rectNewcomer)
    $g.DrawString("Newcomer Mobile Experience", $fontHeader, $brushTextDark, [float]75, [float]175)
    $newcomerItems = @(
        "- User Registration & JWT Login",
        "- Browse 4 Service Categories",
        "- Multi-Criteria Expert Search",
        "- View Smoothed Ratings & Reasons",
        "- Slot Booking & Custom Notes",
        "- Mock Payment (20% Split)",
        "- Post-Service Verified Review"
    )
    $y = 205
    foreach ($item in $newcomerItems) {
        $g.DrawString($item, $fontBody, $brushTextDark, [float]75, [float]$y)
        $y += 22
    }

    # Box 2: Expert Experience
    $rectExpert = New-Object System.Drawing.Rectangle 60, 405, 280, 230
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rectExpert)
    $g.DrawRectangle($penBorder, $rectExpert)
    $g.DrawString("Local Expert Mobile Experience", $fontHeader, $brushTextDark, [float]75, [float]420)
    $expertItems = @(
        "- Expert Registration & JWT Login",
        "- Profile & Bio Management",
        "- Operational Areas (25 Seeded)",
        "- Languages Spoken (8 Seeded)",
        "- Services & Custom Pricing Setup",
        "- Weekly Slot Availability Grid",
        "- Accept / Reject Booking Requests",
        "- Mark Service Completed & Earnings"
    )
    $y = 445
    foreach ($item in $expertItems) {
        $g.DrawString($item, $fontBody, $brushTextDark, [float]75, [float]$y)
        $y += 21
    }

    # 2. APPLICATION TIER (Center)
    $rectApi = New-Object System.Drawing.Rectangle 430, 90, 360, 570
    $brushApiBg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(240, 253, 244))
    $g.FillRectangle($brushApiBg, $rectApi)
    $g.DrawRectangle($penBorder, $rectApi)

    $g.DrawString("APPLICATION LOGIC TIER", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(21, 128, 61))), [float]450, [float]110)
    $g.DrawString("Node.js + Express.js RESTful Web API", $fontSmall, $brushTextMuted, [float]450, [float]130)

    # API Modules
    $modules = @(
        @{ Title = "Authentication & Role Guard"; Desc = "JWT verification, bcrypt password hashing, status checks"; Top = 160 },
        @{ Title = "Matching & Ranking Service"; Desc = "Score = 0.4S + 0.2L + 0.2T + 0.1G + 0.1A (Ma et al.)"; Top = 250 },
        @{ Title = "Booking & Concurrency Engine"; Desc = "SELECT ... FOR UPDATE lock, double-booking prevention"; Top = 340 },
        @{ Title = "Verified Review & Rating Service"; Desc = "Transactional updates to rating_sum & rating_count"; Top = 430 },
        @{ Title = "Reference Data Controllers"; Desc = "Neighborhood areas, language options, service catalog"; Top = 520 }
    )

    foreach ($m in $modules) {
        $r = New-Object System.Drawing.Rectangle 450, $m.Top, 320, 75
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $r)
        $g.DrawRectangle($penBorder, $r)
        $g.DrawString($m.Title, $fontHeader, $brushTextDark, [float]465, [float]($m.Top + 12))
        $g.DrawString($m.Desc, $fontSmall, $brushTextMuted, [float]465, [float]($m.Top + 38))
    }

    # 3. DATABASE TIER (Right)
    $rectDb = New-Object System.Drawing.Rectangle 860, 90, 300, 570
    $brushDbBg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(254, 242, 242))
    $g.FillRectangle($brushDbBg, $rectDb)
    $g.DrawRectangle($penBorder, $rectDb)

    $g.DrawString("DATA PERSISTENCE TIER", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(185, 28, 28))), [float]880, [float]110)
    $g.DrawString("Relational MySQL 8.0 Storage Engine", $fontSmall, $brushTextMuted, [float]880, [float]130)

    $tables = @(
        @{ Name = "users"; Fields = "user_id, name, email, phone, role, status" },
        @{ Name = "experts"; Fields = "expert_id, user_id, rating_sum, rating_count" },
        @{ Name = "areas & expert_areas"; Fields = "area_id, area_name (25 Bengaluru areas)" },
        @{ Name = "languages & expert_languages"; Fields = "language_id, name (Kannada, Hindi, etc.)" },
        @{ Name = "services & expert_services"; Fields = "service_id, category, price, unit" },
        @{ Name = "availability_slots"; Fields = "slot_id, expert_id, weekday, time_slot" },
        @{ Name = "bookings"; Fields = "booking_id, status, amount, commission, date" },
        @{ Name = "reviews"; Fields = "review_id, booking_id (UNIQUE), rating 1-5" }
    )

    $yDb = 160
    foreach ($t in $tables) {
        $r = New-Object System.Drawing.Rectangle 880, $yDb, 260, 52
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $r)
        $g.DrawRectangle($penBorder, $r)
        $g.DrawString($t.Name, $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))), [float]890, [float]($yDb + 6))
        $g.DrawString($t.Fields, $fontSmall, $brushTextMuted, [float]890, [float]($yDb + 26))
        $yDb += 60
    }

    # Connector Arrows
    $g.DrawLine($penArrow, [float]360, [float]270, [float]430, [float]270)
    $g.DrawString("HTTPS / REST", $fontSmall, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(37, 99, 235))), [float]363, [float]252)
    
    $g.DrawLine($penArrow, [float]360, [float]510, [float]430, [float]510)
    $g.DrawString("JWT Bearer", $fontSmall, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(37, 99, 235))), [float]366, [float]492)

    $g.DrawLine($penArrow, [float]790, [float]270, [float]860, [float]270)
    $g.DrawString("MySQL Pool", $fontSmall, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(37, 99, 235))), [float]793, [float]252)

    $g.DrawLine($penArrow, [float]790, [float]510, [float]860, [float]510)
    $g.DrawString("Transactions", $fontSmall, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(37, 99, 235))), [float]793, [float]492)

    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Created $outputPath"
}

function Create-NewcomerWorkflow($outputPath) {
    $width = 1100
    $height = 450
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(248, 250, 252))

    $fontTitle = New-Object System.Drawing.Font("Arial", [float]13, [System.Drawing.FontStyle]::Bold)
    $fontHeader = New-Object System.Drawing.Font("Arial", [float]10, [System.Drawing.FontStyle]::Bold)
    $fontBody = New-Object System.Drawing.Font("Arial", [float]8, [System.Drawing.FontStyle]::Regular)

    $brushDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))
    $penBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(203, 213, 225), [float]1.5)
    $penArrow = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(37, 99, 235), [float]2.0)
    $penArrow.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap([float]5, [float]5)

    $g.DrawString("Newcomer User Workflow: Registration to Verified Review", $fontTitle, $brushDark, [float]30, [float]20)

    $steps = @(
        @{ Title = "1. Registration / Login"; Desc = "Submit credentials, receive JWT, role assigned as 'user'" },
        @{ Title = "2. Filter & Needs Selection"; Desc = "Select need category (PG, Commute, Civic) & area" },
        @{ Title = "3. Algorithmic Ranking"; Desc = "Engine computes trust & need scores, returns reason chips" },
        @{ Title = "4. View Expert Profile"; Desc = "Inspect verified details, rates, languages, past reviews" },
        @{ Title = "5. Request Session"; Desc = "Pick available date & slot, enter location notes" },
        @{ Title = "6. Service & Payment"; Desc = "Expert accepts request, mock payment splits commission" },
        @{ Title = "7. Verified Review"; Desc = "Submit 1-5 rating & feedback, update expert trust score" }
    )

    $x = 30
    for ($i = 0; $i -lt $steps.Count; $i++) {
        $st = $steps[$i]
        $rect = New-Object System.Drawing.Rectangle $x, 80, 125, 280
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rect)
        $g.DrawRectangle($penBorder, $rect)

        $rectH = New-Object System.Drawing.Rectangle $x, 80, 125, 60
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(239, 246, 255))), $rectH)
        $g.DrawRectangle($penBorder, $rectH)
        
        $g.DrawString($st.Title, $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), (New-Object System.Drawing.RectangleF ([float]($x + 5), [float]85, [float]115, [float]50)))
        $g.DrawString($st.Desc, $fontBody, $brushDark, (New-Object System.Drawing.RectangleF ([float]($x + 8), [float]155, [float]110, [float]190)))

        if ($i -lt ($steps.Count - 1)) {
            $g.DrawLine($penArrow, [float]($x + 125), [float]200, [float]($x + 152), [float]200)
        }
        $x += 152
    }

    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Created $outputPath"
}

function Create-ExpertWorkflow($outputPath) {
    $width = 1100
    $height = 450
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(248, 250, 252))

    $fontTitle = New-Object System.Drawing.Font("Arial", [float]13, [System.Drawing.FontStyle]::Bold)
    $fontHeader = New-Object System.Drawing.Font("Arial", [float]10, [System.Drawing.FontStyle]::Bold)
    $fontBody = New-Object System.Drawing.Font("Arial", [float]8, [System.Drawing.FontStyle]::Regular)

    $brushDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))
    $penBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(203, 213, 225), [float]1.5)
    $penArrow = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(16, 185, 129), [float]2.0)
    $penArrow.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap([float]5, [float]5)

    $g.DrawString("Local Expert Workflow: Profile Setup to Assistance Fulfillment", $fontTitle, $brushDark, [float]30, [float]20)

    $steps = @(
        @{ Title = "1. Expert Onboarding"; Desc = "Register with expert role, establish identity profile" },
        @{ Title = "2. Knowledge Profiling"; Desc = "Specify residency years, intro bio, and local expertise" },
        @{ Title = "3. Area & Language Setup"; Desc = "Select known Bengaluru localities & fluent languages" },
        @{ Title = "4. Services & Rates"; Desc = "Configure offered services with hourly or per-visit pricing" },
        @{ Title = "5. Availability Grid"; Desc = "Manage weekly slots (Morning, Afternoon, Evening)" },
        @{ Title = "6. Booking Decision"; Desc = "Review incoming newcomer request; Accept or Decline" },
        @{ Title = "7. Service Completion"; Desc = "Execute session, mark completed, disburse 80% payout" }
    )

    $x = 30
    for ($i = 0; $i -lt $steps.Count; $i++) {
        $st = $steps[$i]
        $rect = New-Object System.Drawing.Rectangle $x, 80, 125, 280
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rect)
        $g.DrawRectangle($penBorder, $rect)

        $rectH = New-Object System.Drawing.Rectangle $x, 80, 125, 60
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(236, 253, 245))), $rectH)
        $g.DrawRectangle($penBorder, $rectH)
        
        $g.DrawString($st.Title, $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(4, 120, 87))), (New-Object System.Drawing.RectangleF ([float]($x + 5), [float]85, [float]115, [float]50)))
        $g.DrawString($st.Desc, $fontBody, $brushDark, (New-Object System.Drawing.RectangleF ([float]($x + 8), [float]155, [float]110, [float]190)))

        if ($i -lt ($steps.Count - 1)) {
            $g.DrawLine($penArrow, [float]($x + 125), [float]200, [float]($x + 152), [float]200)
        }
        $x += 152
    }

    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Created $outputPath"
}

function Create-BookingStateMachine($outputPath) {
    $width = 1100
    $height = 500
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(248, 250, 252))

    $fontTitle = New-Object System.Drawing.Font("Arial", [float]13, [System.Drawing.FontStyle]::Bold)
    $fontState = New-Object System.Drawing.Font("Arial", [float]11, [System.Drawing.FontStyle]::Bold)
    $fontDesc = New-Object System.Drawing.Font("Arial", [float]8.5, [System.Drawing.FontStyle]::Regular)

    $brushDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))
    $penBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(203, 213, 225), [float]2.0)
    $penArrow = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(79, 70, 229), [float]2.5)
    $penArrow.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap([float]6, [float]6)

    $g.DrawString("Booking Lifecycle State Machine and Concurrency Guard", $fontTitle, $brushDark, [float]30, [float]20)

    # 1. State: requested
    $r1 = New-Object System.Drawing.Rectangle 80, 180, 180, 90
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(254, 243, 199))), $r1)
    $g.DrawRectangle($penBorder, $r1)
    $g.DrawString("1. REQUESTED", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(180, 83, 9))), [float]95, [float]195)
    $g.DrawString("Newcomer submits date & slot.`nUnpaid status; awaiting response.", $fontDesc, $brushDark, [float]95, [float]225)

    # 2. State: rejected (Bottom Left)
    $r2 = New-Object System.Drawing.Rectangle 80, 360, 180, 80
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(254, 226, 226))), $r2)
    $g.DrawRectangle($penBorder, $r2)
    $g.DrawString("REJECTED", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(185, 28, 28))), [float]95, [float]375)
    $g.DrawString("Expert declines request.`nLifecycle terminates.", $fontDesc, $brushDark, [float]95, [float]405)

    # 3. State: accepted (Center)
    $r3 = New-Object System.Drawing.Rectangle 440, 180, 200, 90
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(219, 234, 254))), $r3)
    $g.DrawRectangle($penBorder, $r3)
    $g.DrawString("2. ACCEPTED", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), [float]455, [float]195)
    $g.DrawString("Expert agrees to time slot.`nSlot locked via SQL transaction.", $fontDesc, $brushDark, [float]455, [float]225)

    # 4. State: cancelled (Bottom Center)
    $r4 = New-Object System.Drawing.Rectangle 440, 360, 200, 80
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(241, 245, 249))), $r4)
    $g.DrawRectangle($penBorder, $r4)
    $g.DrawString("CANCELLED", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(71, 85, 105))), [float]455, [float]375)
    $g.DrawString("Cancelled before service date`nby either participant.", $fontDesc, $brushDark, [float]455, [float]405)

    # 5. State: completed (Right)
    $r5 = New-Object System.Drawing.Rectangle 820, 180, 210, 90
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(220, 252, 231))), $r5)
    $g.DrawRectangle($penBorder, $r5)
    $g.DrawString("3. COMPLETED", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(21, 128, 61))), [float]835, [float]195)
    $g.DrawString("Assistance delivered.`nDisburses 80% payout to expert.`nUnlocks verified review window.", $fontDesc, $brushDark, [float]835, [float]222)

    # 6. Action: verified review (Top Right)
    $r6 = New-Object System.Drawing.Rectangle 820, 50, 210, 80
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(254, 249, 195))), $r6)
    $g.DrawRectangle($penBorder, $r6)
    $g.DrawString("4. VERIFIED REVIEW", $fontState, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(161, 98, 7))), [float]835, [float]65)
    $g.DrawString("Customer rates 1-5 & comments.`nOne review per booking constraint.", $fontDesc, $brushDark, [float]835, [float]92)

    # Arrows
    $g.DrawLine($penArrow, [float]260, [float]225, [float]440, [float]225)
    $g.DrawString("Expert Accepts", $fontDesc, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), [float]305, [float]205)

    $g.DrawLine($penArrow, [float]170, [float]270, [float]170, [float]360)
    $g.DrawString("Expert Declines", $fontDesc, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(185, 28, 28))), [float]175, [float]310)

    $g.DrawLine($penArrow, [float]540, [float]270, [float]540, [float]360)
    $g.DrawString("Pre-service Cancellation", $fontDesc, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(71, 85, 105))), [float]545, [float]310)

    $g.DrawLine($penArrow, [float]640, [float]225, [float]820, [float]225)
    $g.DrawString("Mock Pay + Service Done", $fontDesc, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(21, 128, 61))), [float]660, [float]205)

    $g.DrawLine($penArrow, [float]925, [float]180, [float]925, [float]130)
    $g.DrawString("Eligible for Review", $fontDesc, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(161, 98, 7))), [float]932, [float]150)

    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Created $outputPath"
}

function Create-AlgorithmFlowchart($outputPath) {
    $width = 1100
    $height = 650
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(248, 250, 252))

    $fontTitle = New-Object System.Drawing.Font("Arial", [float]13, [System.Drawing.FontStyle]::Bold)
    $fontHeader = New-Object System.Drawing.Font("Arial", [float]10, [System.Drawing.FontStyle]::Bold)
    $fontBody = New-Object System.Drawing.Font("Arial", [float]8.5, [System.Drawing.FontStyle]::Regular)
    $fontFormula = New-Object System.Drawing.Font("Consolas", [float]9, [System.Drawing.FontStyle]::Bold)

    $brushDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(15, 23, 42))
    $brushMuted = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(100, 116, 139))
    $penBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(203, 213, 225), [float]1.5)
    $penArrow = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(37, 99, 235), [float]2.0)
    $penArrow.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap([float]5, [float]5)

    $g.DrawString("Multi-Criteria Matching & Bayesian Reputation Smoothing Algorithm", $fontTitle, $brushDark, [float]30, [float]20)

    # 1. Inputs Box
    $rInput = New-Object System.Drawing.Rectangle 50, 70, 280, 100
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(239, 246, 255))), $rInput)
    $g.DrawRectangle($penBorder, $rInput)
    $g.DrawString("User Query Inputs", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), [float]65, [float]80)
    $g.DrawString("• Selected Category & Specific Needs Vector`n• Target Bengaluru Locality (Area ID)`n• Preferred Spoken Language(s)`n• Target Weekday & Time Slot (Morning/Aft/Eve)", $fontBody, $brushDark, [float]65, [float]105)

    # 2. Hard Filter Box
    $rFilter = New-Object System.Drawing.Rectangle 380, 70, 310, 100
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rFilter)
    $g.DrawRectangle($penBorder, $rFilter)
    $g.DrawString("Stage 1: SQL Hard Filter", $fontHeader, $brushDark, [float]395, [float]80)
    $g.DrawString("SELECT experts matching Category & Active Status.`nIf strict mode enabled: candidate must match all`nneeds, locality, and slot without relaxation.", $fontBody, $brushMuted, [float]395, [float]105)

    # Arrow 1 to 2
    $g.DrawLine($penArrow, [float]330, [float]120, [float]380, [float]120)

    # 3. Five Scoring Components
    $rScoring = New-Object System.Drawing.Rectangle 50, 210, 1000, 180
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(240, 253, 244))), $rScoring)
    $g.DrawRectangle($penBorder, $rScoring)
    $g.DrawString("Stage 2: Multi-Criteria Scoring Components Evaluation", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(21, 128, 61))), [float]70, [float]222)

    $comps = @(
        @{ Code = "S: Service Coverage (0.40)"; Formula = "S = matched_needs / total_needs"; Desc = "Set coverage metric prevents penalizing versatile experts." },
        @{ Code = "L: Locality Match (0.20)"; Formula = "L = 1 if area known else 0"; Desc = "Validates local knowledge of target Bengaluru neighborhood." },
        @{ Code = "T: Bayesian Trust (0.20)"; Formula = "T = (Smoothed - 1) / 4`nSmoothed = (5*4.0 + sum) / (5 + n)"; Desc = "Prior-weighted smoothing (Ma et al.) eliminates 1-review bias." },
        @{ Code = "G: Language Alignment (0.10)"; Formula = "G = matched_langs / total_langs"; Desc = "Ensures communication fluency in newcomer's language." },
        @{ Code = "A: Slot Availability (0.10)"; Formula = "A = 1 if slot free else 0"; Desc = "Matches weekly availability grid (Monday to Sunday slots)." }
    )

    $xComp = 70
    foreach ($c in $comps) {
        $rc = New-Object System.Drawing.Rectangle $xComp, 250, 180, 125
        $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rc)
        $g.DrawRectangle($penBorder, $rc)
        $g.DrawString($c.Code, (New-Object System.Drawing.Font("Arial", [float]8.5, [System.Drawing.FontStyle]::Bold)), $brushDark, [float]($xComp + 6), [float]256)
        $g.DrawString($c.Formula, $fontFormula, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(29, 78, 216))), [float]($xComp + 6), [float]284)
        $g.DrawString($c.Desc, $fontBody, $brushMuted, (New-Object System.Drawing.RectangleF ([float]($xComp + 6), [float]320, [float]168, [float]50)))
        $xComp += 192
    }

    # Arrow 2 to 3
    $g.DrawLine($penArrow, [float]535, [float]170, [float]535, [float]210)

    # 4. Score Aggregation Box
    $rAgg = New-Object System.Drawing.Rectangle 50, 420, 520, 100
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rAgg)
    $g.DrawRectangle($penBorder, $rAgg)
    $g.DrawString("Stage 3: Linear Utility Aggregation", $fontHeader, $brushDark, [float]65, [float]430)
    $g.DrawString("Score = 0.40*S + 0.20*L + 0.20*T + 0.10*G + 0.10*A", $fontFormula, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(180, 83, 9))), [float]65, [float]455)
    $g.DrawString("Yields normalized score between 0.000 and 1.000.`nTolerance tested with +/- 10% weight perturbation (100% stable).", $fontBody, $brushMuted, [float]65, [float]480)

    # 5. Explainability Box
    $rExp = New-Object System.Drawing.Rectangle 610, 420, 440, 100
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $rExp)
    $g.DrawRectangle($penBorder, $rExp)
    $g.DrawString("Stage 4: Explainability & Reason Chips Generation", $fontHeader, $brushDark, [float]625, [float]430)
    $g.DrawString("Generates dynamic transparent chips:`n'Covers both needs' | 'Knows Koramangala' | '4.7 rating (50 reviews)'`nSorted descending by Score, then by review count.", $fontBody, $brushMuted, [float]625, [float]455)

    # Arrows between 3, 4, 5
    $g.DrawLine($penArrow, [float]310, [float]390, [float]310, [float]420)
    $g.DrawLine($penArrow, [float]570, [float]470, [float]610, [float]470)

    # 6. Final Result Box
    $rRes = New-Object System.Drawing.Rectangle 50, 545, 1000, 75
    $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(254, 242, 242))), $rRes)
    $g.DrawRectangle($penBorder, $rRes)
    $g.DrawString("Final Output: Ranked Candidate Feed Dispatched to Newcomer Mobile Screen", $fontHeader, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(185, 28, 28))), [float]70, [float]558)
    $g.DrawString("Returns top matching verified experts with profile cards, transparent reason chips, starting rates, and verified ratings.", $fontBody, $brushDark, [float]70, [float]583)

    $g.DrawLine($penArrow, [float]535, [float]520, [float]535, [float]545)

    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Output "Created $outputPath"
}

$dir = "C:\Users\moham\.gemini\antigravity\scratch\bengaluru-newcomer-marketplace\Synopsis"
Create-ArchitectureDiagram (Join-Path $dir "diagram_4_1.png")
Create-NewcomerWorkflow (Join-Path $dir "diagram_4_2.png")
Create-ExpertWorkflow (Join-Path $dir "diagram_4_3.png")
Create-BookingStateMachine (Join-Path $dir "diagram_4_4.png")
Create-AlgorithmFlowchart (Join-Path $dir "diagram_4_5.png")
