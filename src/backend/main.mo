import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Set "mo:core/Set";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

import AccessControl "authorization/access-control";


actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  let users = Map.empty<Principal, UserProfile>();
  let cars = Map.empty<Text, Car>();
  let spots = Map.empty<Text, Spot>();
  let challenges = Map.empty<Text, Challenge>();
  let userChallenges = Map.empty<Principal, [UserChallengeProgress]>();

  public type RarityTier = {
    #common;
    #uncommon;
    #rare;
    #ultraRare;
    #legendary;
  };

  public type UserProfile = {
    id : Principal;
    username : Text;
    displayName : Text;
    city : Text;
    bio : Text;
    avatarBlobId : ?Text;
    totalSpots : Nat;
    rareSpots : Nat;
    xp : Nat;
    level : Nat;
    spotStreak : Nat;
    lastSpotDate : ?Text;
    gears : Nat;
    badges : [Text];
    following : [Principal];
    followers : [Principal];
  };

  public type Car = {
    id : Text;
    make : Text;
    model : Text;
    generation : ?Text;
    yearStart : Nat;
    yearEnd : ?Nat;
    rarityTier : RarityTier;
    baseXP : Nat;
    category : Text;
    engineType : ?Text;
  };

  public type Spot = {
    id : Text;
    userId : Principal;
    username : Text;
    carId : Text;
    photoBlobId : Text;
    approxLat : Float;
    approxLon : Float;
    city : Text;
    country : Text;
    timestamp : Int;
    xpAwarded : Nat;
    gearsAwarded : Nat;
    isPublic : Bool;
    likes : [Principal];
    comments : [Comment];
    bonuses : [Text];
  };

  public type Comment = {
    id : Text;
    userId : Principal;
    username : Text;
    text : Text;
    timestamp : Int;
  };

  public type Challenge = {
    id : Text;
    title : Text;
    description : Text;
    type_ : { #daily; #weekly };
    requirement : ChallengeRequirement;
    xpReward : Nat;
    gearsReward : Nat;
    badgeReward : ?Text;
    expiresAt : Int;
  };

  public type ChallengeRequirement = {
    #spotCount : Nat;
    #rarityTier : RarityTier;
    #category : Text;
    #engineType : Text;
  };

  public type UserChallengeProgress = {
    challengeId : Text;
    userId : Principal;
    progress : Nat;
    completed : Bool;
    completedAt : ?Int;
  };

  public type LeaderboardEntry = {
    userId : Principal;
    username : Text;
    displayName : Text;
    level : Nat;
    totalSpots : Nat;
    xp : Nat;
    city : Text;
  };

  module UserProfile {
    public func compare(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      switch (Text.compare(profile1.username, profile2.username)) {
        case (#equal) { Text.compare(profile1.displayName, profile2.displayName) };
        case (order) { order };
      };
    };

    public func compareByXP(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Nat.compare(profile1.xp, profile2.xp);
    };
  };

  module Comment {
    public func compare(comment1 : Comment, comment2 : Comment) : Order.Order {
      switch (comment1.timestamp, comment2.timestamp) {
        case (a, b) {
          if (a < b) { #less } else if (a > b) { #greater } else { #equal };
        };
      };
    };
  };

  public type SpotSubmission = {
    carId : Text;
    photoBlobId : Text;
    approxLat : Float;
    approxLon : Float;
    city : Text;
    country : Text;
    isPublic : Bool;
  };

  public type UpdateProfileInput = {
    displayName : Text;
    city : Text;
    bio : Text;
    avatarBlobId : ?Text;
  };

  // User Management Functions

  public shared ({ caller }) func createProfile(username : Text, displayName : Text, city : Text, bio : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    if (users.containsKey(caller)) { Runtime.trap("Profile already exists") };
    for ((_, user) in users.entries()) {
      if (user.username == username) {
        Runtime.trap("Username already taken");
      };
    };

    let profile : UserProfile = {
      id = caller;
      username;
      displayName;
      city;
      bio;
      avatarBlobId = null;
      totalSpots = 0;
      rareSpots = 0;
      xp = 0;
      level = 1;
      spotStreak = 0;
      lastSpotDate = null;
      gears = 0;
      badges = [];
      following = [];
      followers = [];
    };
    users.add(caller, profile);
  };

  public shared ({ caller }) func updateProfile(input : UpdateProfileInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let profile = switch (users.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
    let updatedProfile : UserProfile = {
      profile with
      displayName = input.displayName;
      city = input.city;
      bio = input.bio;
      avatarBlobId = input.avatarBlobId;
    };
    users.add(caller, updatedProfile);
  };

  public query ({ caller }) func getProfile(userId : Principal) : async UserProfile {
    // Public profiles can be viewed by anyone including guests
    switch (users.get(userId)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getMyProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their own profile");
    };

    switch (users.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
  };

  // Required by frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    users.get(caller);
  };

  // Required by frontend
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    users.get(user);
  };

  // Required by frontend
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    users.add(caller, profile);
  };

  public shared ({ caller }) func followUser(targetUserId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow other users");
    };

    if (caller == targetUserId) {
      Runtime.trap("Cannot follow yourself");
    };
    let callerProfile = switch (users.get(caller)) {
      case (null) { Runtime.trap("Caller profile not found") };
      case (?profile) { profile };
    };

    let targetProfile = switch (users.get(targetUserId)) {
      case (null) { Runtime.trap("Target profile not found") };
      case (?profile) { profile };
    };

    let updatedFollowing = callerProfile.following.concat([targetUserId]);
    let updatedFollowers = targetProfile.followers.concat([caller]);

    users.add(
      caller,
      { callerProfile with following = updatedFollowing }
    );
    users.add(
      targetUserId,
      { targetProfile with followers = updatedFollowers }
    );
  };

  public shared ({ caller }) func unfollowUser(targetUserId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow other users");
    };

    let callerProfile = switch (users.get(caller)) {
      case (null) { Runtime.trap("Caller profile not found") };
      case (?profile) { profile };
    };

    let targetProfile = switch (users.get(targetUserId)) {
      case (null) { Runtime.trap("Target profile not found") };
      case (?profile) { profile };
    };

    let updatedFollowing = callerProfile.following.filter(func(id) { id != targetUserId });
    let updatedFollowers = targetProfile.followers.filter(func(id) { id != caller });

    users.add(
      caller,
      { callerProfile with following = updatedFollowing }
    );
    users.add(
      targetUserId,
      { targetProfile with followers = updatedFollowers }
    );
  };

  public query ({ caller }) func getFollowers(userId : Principal) : async [UserProfile] {
    // Anyone can view followers list (public social graph)
    let profile = switch (users.get(userId)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
    let followers = profile.followers.map(
      func(followerId) {
        switch (users.get(followerId)) {
          case (null) { Runtime.trap("Follower not found") };
          case (?followerProfile) { followerProfile };
        };
      }
    );
    followers;
  };

  public query ({ caller }) func getFollowing(userId : Principal) : async [UserProfile] {
    // Anyone can view following list (public social graph)
    let profile = switch (users.get(userId)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
    let following = profile.following.map(
      func(followingId) {
        switch (users.get(followingId)) {
          case (null) { Runtime.trap("Following user not found") };
          case (?followingProfile) { followingProfile };
        };
      }
    );
    following;
  };

  // Car Database Functions

  public query ({ caller }) func getCarsByRarity(rarityTier : RarityTier) : async [Car] {
    // Public car database - anyone can query
    cars.values().toArray().filter(func(car) { car.rarityTier == rarityTier });
  };

  public query ({ caller }) func getCarById(carId : Text) : async Car {
    // Public car database - anyone can query
    switch (cars.get(carId)) {
      case (null) { Runtime.trap("Car not found") };
      case (?car) { car };
    };
  };

  public query ({ caller }) func getCarMakes() : async [Text] {
    // FIXED: Return deduplicated list of all car makes
    let carMakerSet = Set.empty<Text>();

    for ((_, car) in cars.entries()) {
      carMakerSet.add(car.make);
    };

    carMakerSet.toArray();
  };

  public query ({ caller }) func getAllCars() : async [Car] {
    // Public query - anyone can view all cars
    cars.values().toArray();
  };

  public shared ({ caller }) func initializeCarDatabase() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can initialize database");
    };

    // Idempotent: if cars map already has entries, do nothing
    if (not cars.isEmpty()) { return () };

    let carArray : [Car] = [
      {
        id = "car-001";
        make = "Toyota";
        model = "Camry";
        generation = ?"XV70";
        yearStart = 2018;
        yearEnd = ?2024;
        rarityTier = #common;
        baseXP = 50;
        category = "Sedan";
        engineType = ?"2.5L I4";
      },
      {
        id = "car-002";
        make = "Honda";
        model = "Civic";
        generation = ?"11th Gen";
        yearStart = 2022;
        yearEnd = null;
        rarityTier = #common;
        baseXP = 55;
        category = "Sedan";
        engineType = ?"1.5L Turbo";
      },
      {
        id = "car-003";
        make = "Ford";
        model = "F-150";
        generation = ?"14th Gen";
        yearStart = 2021;
        yearEnd = null;
        rarityTier = #common;
        baseXP = 50;
        category = "Truck";
        engineType = ?"3.5L V6 EcoBoost";
      },
      {
        id = "car-004";
        make = "Chevrolet";
        model = "Malibu";
        generation = null;
        yearStart = 2019;
        yearEnd = null;
        rarityTier = #common;
        baseXP = 45;
        category = "Sedan";
        engineType = ?"1.5L Turbo";
      },
      {
        id = "car-005";
        make = "BMW";
        model = "3 Series";
        generation = ?"G20";
        yearStart = 2019;
        yearEnd = null;
        rarityTier = #uncommon;
        baseXP = 120;
        category = "Sedan";
        engineType = ?"2.0L Turbo";
      },
      {
        id = "car-006";
        make = "Mercedes-Benz";
        model = "C-Class";
        generation = ?"W206";
        yearStart = 2021;
        yearEnd = null;
        rarityTier = #uncommon;
        baseXP = 130;
        category = "Sedan";
        engineType = ?"1.5L Mild Hybrid";
      },
      {
        id = "car-007";
        make = "Audi";
        model = "A4";
        generation = ?"B9";
        yearStart = 2016;
        yearEnd = null;
        rarityTier = #uncommon;
        baseXP = 125;
        category = "Sedan";
        engineType = ?"2.0L TFSI";
      },
      {
        id = "car-008";
        make = "Volkswagen";
        model = "Golf GTI";
        generation = ?"Mk8";
        yearStart = 2020;
        yearEnd = null;
        rarityTier = #uncommon;
        baseXP = 140;
        category = "Hot Hatch";
        engineType = ?"2.0L TSI";
      },
      {
        id = "car-009";
        make = "Porsche";
        model = "911";
        generation = ?"992";
        yearStart = 2019;
        yearEnd = null;
        rarityTier = #rare;
        baseXP = 350;
        category = "Sports Car";
        engineType = ?"3.0L Flat-6";
      },
      {
        id = "car-010";
        make = "BMW";
        model = "M3";
        generation = ?"G80";
        yearStart = 2021;
        yearEnd = null;
        rarityTier = #rare;
        baseXP = 380;
        category = "Sport Sedan";
        engineType = ?"3.0L S58";
      },
      {
        id = "car-011";
        make = "Ferrari";
        model = "Roma";
        generation = null;
        yearStart = 2020;
        yearEnd = null;
        rarityTier = #rare;
        baseXP = 500;
        category = "Grand Tourer";
        engineType = ?"3.9L V8";
      },
      {
        id = "car-012";
        make = "Lamborghini";
        model = "Huracan";
        generation = ?"EVO";
        yearStart = 2019;
        yearEnd = null;
        rarityTier = #rare;
        baseXP = 480;
        category = "Supercar";
        engineType = ?"5.2L V10";
      },
      {
        id = "car-013";
        make = "Ferrari";
        model = "SF90 Stradale";
        generation = null;
        yearStart = 2020;
        yearEnd = null;
        rarityTier = #ultraRare;
        baseXP = 800;
        category = "Hybrid Supercar";
        engineType = ?"4.0L V8 Hybrid";
      },
      {
        id = "car-014";
        make = "Lamborghini";
        model = "Aventador SVJ";
        generation = null;
        yearStart = 2018;
        yearEnd = ?2021;
        rarityTier = #ultraRare;
        baseXP = 850;
        category = "Supercar";
        engineType = ?"6.5L V12";
      },
      {
        id = "car-015";
        make = "McLaren";
        model = "765LT";
        generation = null;
        yearStart = 2020;
        yearEnd = null;
        rarityTier = #ultraRare;
        baseXP = 820;
        category = "Supercar";
        engineType = ?"4.0L M840T";
      },
      {
        id = "car-016";
        make = "Bugatti";
        model = "Chiron";
        generation = null;
        yearStart = 2016;
        yearEnd = null;
        rarityTier = #ultraRare;
        baseXP = 1200;
        category = "Hypercar";
        engineType = ?"8.0L W16";
      },
      {
        id = "car-017";
        make = "Pagani";
        model = "Huayra Roadster BC";
        generation = null;
        yearStart = 2019;
        yearEnd = ?2021;
        rarityTier = #legendary;
        baseXP = 2000;
        category = "Hypercar";
        engineType = ?"6.0L AMG V12";
      },
      {
        id = "car-018";
        make = "Koenigsegg";
        model = "Jesko";
        generation = null;
        yearStart = 2020;
        yearEnd = null;
        rarityTier = #legendary;
        baseXP = 2500;
        category = "Hypercar";
        engineType = ?"5.0L Twin-Turbo V8";
      },
      {
        id = "car-019";
        make = "Bugatti";
        model = "La Voiture Noire";
        generation = null;
        yearStart = 2019;
        yearEnd = ?2019;
        rarityTier = #legendary;
        baseXP = 5000;
        category = "One-Off Hypercar";
        engineType = ?"8.0L W16";
      },
      {
        id = "car-020";
        make = "Ferrari";
        model = "Monza SP1";
        generation = null;
        yearStart = 2018;
        yearEnd = ?2019;
        rarityTier = #legendary;
        baseXP = 3000;
        category = "Limited Series";
        engineType = ?"6.5L V12";
      },
    ];

    for (car in carArray.values()) {
      cars.add(car.id, car);
    };
  };

  public shared ({ caller }) func seedCars(carsData : [Car]) : async () {
    // Admin-only function to seed car database
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed cars");
    };

    for (car in carsData.values()) {
      cars.add(car.id, car);
    };
  };

  // Spot Functions

  public shared ({ caller }) func submitSpot(submission : SpotSubmission) : async Spot {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit spots");
    };

    let profile = switch (users.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };

    let car = switch (cars.get(submission.carId)) {
      case (null) { Runtime.trap("Car not found") };
      case (?car) { car };
    };

    // Calculate XP and gears based on car rarity
    let xpAwarded = car.baseXP;
    let gearsAwarded : Nat = switch (car.rarityTier) {
      case (#common) { 10 };
      case (#uncommon) { 25 };
      case (#rare) { 50 };
      case (#ultraRare) { 100 };
      case (#legendary) { 250 };
    };

    let spotId = caller.toText() # "-" # Time.now().toText();

    let spot : Spot = {
      id = spotId;
      userId = caller;
      username = profile.username;
      carId = submission.carId;
      photoBlobId = submission.photoBlobId;
      approxLat = submission.approxLat;
      approxLon = submission.approxLon;
      city = submission.city;
      country = submission.country;
      timestamp = Time.now();
      xpAwarded = xpAwarded;
      gearsAwarded = gearsAwarded;
      isPublic = submission.isPublic;
      likes = [];
      comments = [];
      bonuses = [];
    };

    // FIXED: Recalculate level after awarding XP
    let newXP = profile.xp + xpAwarded;
    let calculatedLevel = newXP / 1000 + 1;
    let newLevel = if (calculatedLevel > 50) { 50 } else { calculatedLevel };

    let updatedProfile : UserProfile = {
      profile with
      xp = newXP;
      gears = profile.gears + gearsAwarded;
      totalSpots = profile.totalSpots + 1;
      level = newLevel;
    };

    users.add(caller, updatedProfile);
    spots.add(spotId, spot);

    spot;
  };

  public query ({ caller }) func getSpot(spotId : Text) : async Spot {
    // Anyone can view public spots, only owner can view private spots
    let spot = switch (spots.get(spotId)) {
      case (null) { Runtime.trap("Spot not found") };
      case (?spot) { spot };
    };

    if (not spot.isPublic and spot.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Cannot view private spot");
    };

    spot;
  };

  public query ({ caller }) func getMySpots(page : Nat, pageSize : Nat) : async [Spot] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their spots");
    };

    let allSpots = spots.values().toArray();
    let mySpots = allSpots.filter(func(spot) { spot.userId == caller });
    let start = page * pageSize;
    let end = start + pageSize;
    if (start >= mySpots.size()) {
      return [];
    };
    let actualEnd = if (end > mySpots.size()) { mySpots.size() } else { end };
    mySpots.sliceToArray(start, actualEnd);
  };

  public query ({ caller }) func getUserSpots(userId : Principal, page : Nat, pageSize : Nat) : async [Spot] {
    // Anyone can view another user's public spots
    let allSpots = spots.values().toArray();
    let userSpots = allSpots.filter(func(spot) { spot.userId == userId and spot.isPublic });
    let start = page * pageSize;
    let end = start + pageSize;
    if (start >= userSpots.size()) {
      return [];
    };
    let actualEnd = if (end > userSpots.size()) { userSpots.size() } else { end };
    userSpots.sliceToArray(start, actualEnd);
  };

  public query ({ caller }) func getPublicSpots(page : Nat, pageSize : Nat) : async [Spot] {
    // Anyone can view public spots feed
    let allSpots = spots.values().toArray();
    let publicSpots = allSpots.filter(func(spot) { spot.isPublic });
    let start = page * pageSize;
    let end = start + pageSize;
    if (start >= publicSpots.size()) {
      return [];
    };
    let actualEnd = if (end > publicSpots.size()) { publicSpots.size() } else { end };
    publicSpots.sliceToArray(start, actualEnd);
  };

  public shared ({ caller }) func likeSpot(spotId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like spots");
    };

    let spot = switch (spots.get(spotId)) {
      case (null) { Runtime.trap("Spot not found") };
      case (?spot) { spot };
    };

    // Check if spot is public or owned by caller
    if (not spot.isPublic and spot.userId != caller) {
      Runtime.trap("Unauthorized: Cannot like private spot");
    };

    let alreadyLiked = spot.likes.filter(func(id) { id == caller }).size() > 0;
    let updatedLikes = if (alreadyLiked) {
      spot.likes.filter(func(id) { id != caller });
    } else {
      spot.likes.concat([caller]);
    };

    let updatedSpot : Spot = { spot with likes = updatedLikes };
    spots.add(spotId, updatedSpot);
  };

  public shared ({ caller }) func addComment(spotId : Text, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment on spots");
    };

    let profile = switch (users.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };

    let spot = switch (spots.get(spotId)) {
      case (null) { Runtime.trap("Spot not found") };
      case (?spot) { spot };
    };

    // Check if spot is public or owned by caller
    if (not spot.isPublic and spot.userId != caller) {
      Runtime.trap("Unauthorized: Cannot comment on private spot");
    };

    let commentId = caller.toText() # "-" # Time.now().toText();
    let comment : Comment = {
      id = commentId;
      userId = caller;
      username = profile.username;
      text = text;
      timestamp = Time.now();
    };

    let updatedComments = spot.comments.concat([comment]);
    let updatedSpot : Spot = { spot with comments = updatedComments };
    spots.add(spotId, updatedSpot);
  };

  public query ({ caller }) func getActivityFeed(page : Nat, pageSize : Nat) : async [Spot] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view activity feed");
    };

    let profile = switch (users.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) { profile };
    };

    let allSpots = spots.values().toArray();
    let feedSpots = allSpots.filter(
      func(spot) {
        spot.isPublic and (
          profile.following.filter(func(id) { id == spot.userId }).size() > 0
        );
      }
    );

    let start = page * pageSize;
    let end = start + pageSize;
    if (start >= feedSpots.size()) {
      return [];
    };
    let actualEnd = if (end > feedSpots.size()) { feedSpots.size() } else { end };
    feedSpots.sliceToArray(start, actualEnd);
  };

  // Leaderboard Functions

  public query ({ caller }) func getRankedUsers(limit : Nat) : async [UserProfile] {
    // Public leaderboard - anyone can view
    users.values().toArray().sort(UserProfile.compareByXP).sliceToArray(0, limit);
  };

  public query ({ caller }) func getLeaderboard(scope : { #city : Text; #global }, timeFilter : { #daily; #weekly; #allTime }, page : Nat, pageSize : Nat) : async [LeaderboardEntry] {
    // Public leaderboard - anyone can view
    let allUsers = users.values().toArray();

    let filteredUsers = switch (scope) {
      case (#city(cityName)) {
        allUsers.filter(func(user) { user.city == cityName });
      };
      case (#global) { allUsers };
    };

    // FIXED: Use user.id instead of hardcoded Principal
    let entries = filteredUsers.map(
      func(user : UserProfile) : LeaderboardEntry {
        {
          userId = user.id;
          username = user.username;
          displayName = user.displayName;
          level = user.level;
          totalSpots = user.totalSpots;
          xp = user.xp;
          city = user.city;
        };
      }
    );

    let start = page * pageSize;
    let end = start + pageSize;
    if (start >= entries.size()) {
      return [];
    };
    let actualEnd = if (end > entries.size()) { entries.size() } else { end };
    entries.sliceToArray(start, actualEnd);
  };

  // Utility Functions

  public query ({ caller }) func getAllSpots() : async [Spot] {
    // Admin-only function to view all spots
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all spots");
    };
    spots.values().toArray();
  };
};
