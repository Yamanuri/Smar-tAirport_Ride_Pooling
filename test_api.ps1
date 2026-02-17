# 1. Create a User
Write-Host "Creating User..." -ForegroundColor Cyan
$userBody = @{
    name = "PowerShell User"
    email = "psuser_$(Get-Random)@test.com"
} | ConvertTo-Json

$userResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method Post -ContentType "application/json" -Body $userBody
Write-Host "User Created! ID: $($userResponse.id)" -ForegroundColor Green

# 2. Register a Cab
Write-Host "`nRegistering a Cab..." -ForegroundColor Cyan
$cabBody = @{
    driver_name = "PowerShell Driver"
    capacity = 4
    location = @{
        type = "Point"
        coordinates = @(77.209, 28.613)
    }
} | ConvertTo-Json -Depth 5

$cabResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/cabs" -Method Post -ContentType "application/json" -Body $cabBody
Write-Host "Cab Registered! ID: $($cabResponse.id)" -ForegroundColor Green

# 3. Book a Ride
Write-Host "`nBooking a Ride..." -ForegroundColor Cyan
$bookingBody = @{
    user_id = $userResponse.id
    source = @{
        type = "Point"
        coordinates = @(77.209, 28.613)
    }
    destination = @{
        type = "Point"
        coordinates = @(77.229, 28.633)
    }
    luggage_count = 1
    detour_tolerance = 2
} | ConvertTo-Json -Depth 5

try {
    $bookingResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/bookings" -Method Post -ContentType "application/json" -Body $bookingBody
    Write-Host "Booking Created! Status: $($bookingResponse.status)" -ForegroundColor Green
    
    if ($bookingResponse.status -eq "MATCHED") {
        Write-Host "✅ SUCCESS: Ride Matched with Cab ID: $($bookingResponse.cab.id)" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ Status is $($bookingResponse.status)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error Booking Ride: $($_.Exception.Message)" -ForegroundColor Red
}
