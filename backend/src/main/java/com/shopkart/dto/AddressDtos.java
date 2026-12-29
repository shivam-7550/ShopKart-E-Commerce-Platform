package com.shopkart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AddressDtos {

    private AddressDtos() {}

    public record AddressRequest(
            @NotBlank(message = "Full name is required")
            @Size(max = 100)
            String fullName,

            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit Indian mobile number")
            String phone,

            @NotBlank(message = "Pincode is required")
            @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Enter a valid 6-digit Indian pincode")
            String pincode,

            @NotBlank(message = "Locality is required")
            @Size(max = 120)
            String locality,

            @NotBlank(message = "Street address is required")
            @Size(max = 300)
            String streetAddress,

            @NotBlank(message = "City is required")
            @Size(max = 80)
            String city,

            @NotBlank(message = "State is required")
            @Size(max = 80)
            String state,

            @Size(max = 120)
            String landmark,

            @Pattern(regexp = "^(HOME|WORK)$", message = "Address type must be HOME or WORK")
            String addressType,

            boolean defaultAddress
    ) {}

    public record AddressDto(
            Long id,
            String fullName,
            String phone,
            String pincode,
            String locality,
            String streetAddress,
            String city,
            String state,
            String landmark,
            String addressType,
            boolean defaultAddress
    ) {}
}
