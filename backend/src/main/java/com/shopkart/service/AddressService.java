package com.shopkart.service;

import com.shopkart.dto.AddressDtos.*;
import com.shopkart.entity.Address;
import com.shopkart.entity.User;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.AddressRepository;
import com.shopkart.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final CurrentUser currentUser;

    public AddressService(AddressRepository addressRepository, CurrentUser currentUser) {
        this.addressRepository = addressRepository;
        this.currentUser = currentUser;
    }

    public List<AddressDto> getMyAddresses() {
        User user = currentUser.get();
        return addressRepository.findByUserIdOrderByDefaultAddressDescIdDesc(user.getId())
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public AddressDto create(AddressRequest req) {
        User user = currentUser.get();
        List<Address> existing = addressRepository.findByUserIdOrderByDefaultAddressDescIdDesc(user.getId());
        boolean makeDefault = req.defaultAddress() || existing.isEmpty();

        if (makeDefault) {
            clearDefaults(existing);
        }

        Address a = new Address();
        a.setUser(user);
        apply(a, req);
        a.setDefaultAddress(makeDefault);
        return toDto(addressRepository.save(a));
    }

    @Transactional
    public AddressDto update(Long id, AddressRequest req) {
        User user = currentUser.get();
        Address a = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));

        if (req.defaultAddress()) {
            clearDefaults(addressRepository.findByUserIdOrderByDefaultAddressDescIdDesc(user.getId()));
        }

        apply(a, req);
        a.setDefaultAddress(req.defaultAddress() || a.isDefaultAddress());
        return toDto(addressRepository.save(a));
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUser.get();
        Address a = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        addressRepository.delete(a);
    }

    private void clearDefaults(List<Address> addresses) {
        for (Address addr : addresses) {
            if (addr.isDefaultAddress()) {
                addr.setDefaultAddress(false);
                addressRepository.save(addr);
            }
        }
    }

    private void apply(Address a, AddressRequest req) {
        a.setFullName(req.fullName().trim());
        a.setPhone(req.phone().trim());
        a.setPincode(req.pincode().trim());
        a.setLocality(req.locality().trim());
        a.setStreetAddress(req.streetAddress().trim());
        a.setCity(req.city().trim());
        a.setState(req.state().trim());
        a.setLandmark(req.landmark() == null ? "" : req.landmark().trim());
        a.setAddressType(req.addressType() == null || req.addressType().isBlank() ? "HOME" : req.addressType());
    }

    private AddressDto toDto(Address a) {
        return new AddressDto(
                a.getId(), a.getFullName(), a.getPhone(), a.getPincode(),
                a.getLocality(), a.getStreetAddress(), a.getCity(), a.getState(),
                a.getLandmark(), a.getAddressType(), a.isDefaultAddress()
        );
    }
}
