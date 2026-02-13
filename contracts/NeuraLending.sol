// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title NeuraLending
 * @notice A fully-collateralized lending pool on Neura testnet
 * @dev Single file implementation with ANKR (native) and tETH (internal ERC20)
 */
contract NeuraLending {
    // ============ State Variables ============
    
    address public owner;
    bool public paused;
    bool private locked;
    
    // tETH Token State
    string public constant tETH_NAME = "Test Ether";
    string public constant tETH_SYMBOL = "tETH";
    uint8 public constant tETH_DECIMALS = 18;
    uint256 public tETH_totalSupply;
    
    mapping(address => uint256) public tETH_balanceOf;
    mapping(address => mapping(address => uint256)) public tETH_allowance;
    mapping(address => uint256) public lastFaucetTime;
    
    uint256 public constant FAUCET_COOLDOWN = 1 hours;
    uint256 public constant FAUCET_AMOUNT = 100 ether;
    
    // Lending State
    mapping(address => uint256) public suppliedANKR;
    mapping(address => uint256) public suppliedTETH;
    mapping(address => uint256) public debtANKR;
    mapping(address => uint256) public debtTETH;
    
    uint256 public totalSuppliedANKR;
    uint256 public totalSuppliedTETH;
    uint256 public totalBorrowedANKR;
    uint256 public totalBorrowedTETH;
    
    // ============ Events ============
    
    event Supply(address indexed user, address indexed asset, uint256 amount);
    event Borrow(address indexed user, address indexed asset, uint256 amount);
    event Repay(address indexed user, address indexed asset, uint256 amount);
    event Withdraw(address indexed user, address indexed asset, uint256 amount);
    event Paused(bool status);
    
    // tETH Events
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event FaucetMint(address indexed user, uint256 amount);
    
    // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "NOT_OWNER");
        _;
    }
    
    modifier whenNotPaused() {
        require(!paused, "PAUSED");
        _;
    }
    
    modifier nonReentrant() {
        require(!locked, "REENTRANT");
        locked = true;
        _;
        locked = false;
    }
    
    // ============ Constructor ============
    
    constructor() {
        owner = msg.sender;
        paused = false;
        locked = false;
    }
    
    // ============ Admin Functions ============
    
    function pause() external onlyOwner {
        paused = true;
        emit Paused(true);
    }
    
    function unpause() external onlyOwner {
        paused = false;
        emit Paused(false);
    }
    
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "ZERO_ADDRESS");
        owner = newOwner;
    }
    
    // ============ tETH Token Functions ============
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(to != address(0), "ZERO_ADDRESS");
        require(tETH_balanceOf[msg.sender] >= amount, "INSUFFICIENT_BALANCE");
        
        tETH_balanceOf[msg.sender] -= amount;
        tETH_balanceOf[to] += amount;
        
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        require(spender != address(0), "ZERO_ADDRESS");
        
        tETH_allowance[msg.sender][spender] = amount;
        
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(from != address(0), "ZERO_ADDRESS");
        require(to != address(0), "ZERO_ADDRESS");
        require(tETH_balanceOf[from] >= amount, "INSUFFICIENT_BALANCE");
        require(tETH_allowance[from][msg.sender] >= amount, "INSUFFICIENT_ALLOWANCE");
        
        tETH_balanceOf[from] -= amount;
        tETH_balanceOf[to] += amount;
        tETH_allowance[from][msg.sender] -= amount;
        
        emit Transfer(from, to, amount);
        return true;
    }
    
    function faucetMintTETH(uint256 amount) external whenNotPaused {
        require(amount > 0 && amount <= FAUCET_AMOUNT, "INVALID_AMOUNT");
        require(block.timestamp >= lastFaucetTime[msg.sender] + FAUCET_COOLDOWN, "COOLDOWN_ACTIVE");
        
        lastFaucetTime[msg.sender] = block.timestamp;
        tETH_balanceOf[msg.sender] += amount;
        tETH_totalSupply += amount;
        
        emit Transfer(address(0), msg.sender, amount);
        emit FaucetMint(msg.sender, amount);
    }
    
    function getFaucetCooldown(address user) external view returns (uint256) {
        uint256 nextTime = lastFaucetTime[user] + FAUCET_COOLDOWN;
        if (block.timestamp >= nextTime) {
            return 0;
        }
        return nextTime - block.timestamp;
    }
    
    // ============ Supply Functions ============
    
    function supplyANKR() external payable whenNotPaused nonReentrant {
        require(msg.value > 0, "ZERO_AMOUNT");
        
        suppliedANKR[msg.sender] += msg.value;
        totalSuppliedANKR += msg.value;
        
        emit Supply(msg.sender, address(0), msg.value);
    }
    
    function supplyTETH(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        require(tETH_balanceOf[msg.sender] >= amount, "INSUFFICIENT_BALANCE");
        
        tETH_balanceOf[msg.sender] -= amount;
        tETH_balanceOf[address(this)] += amount;
        
        suppliedTETH[msg.sender] += amount;
        totalSuppliedTETH += amount;
        
        emit Transfer(msg.sender, address(this), amount);
        emit Supply(msg.sender, address(this), amount);
    }
    
    // ============ Borrow Functions ============
    
    function borrowANKR(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        
        uint256 userTotalSupply = suppliedANKR[msg.sender] + suppliedTETH[msg.sender];
        require(userTotalSupply > 0, "NO_SUPPLY");
        
        uint256 userTotalDebt = debtANKR[msg.sender] + debtTETH[msg.sender];
        uint256 newTotalDebt = userTotalDebt + amount;
        require(newTotalDebt <= userTotalSupply, "EXCEEDS_COLLATERAL");
        
        require(address(this).balance >= amount, "INSUFFICIENT_LIQUIDITY");
        
        debtANKR[msg.sender] += amount;
        totalBorrowedANKR += amount;
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "TRANSFER_FAILED");
        
        emit Borrow(msg.sender, address(0), amount);
    }
    
    function borrowTETH(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        
        uint256 userTotalSupply = suppliedANKR[msg.sender] + suppliedTETH[msg.sender];
        require(userTotalSupply > 0, "NO_SUPPLY");
        
        uint256 userTotalDebt = debtANKR[msg.sender] + debtTETH[msg.sender];
        uint256 newTotalDebt = userTotalDebt + amount;
        require(newTotalDebt <= userTotalSupply, "EXCEEDS_COLLATERAL");
        
        require(tETH_balanceOf[address(this)] >= amount, "INSUFFICIENT_LIQUIDITY");
        
        debtTETH[msg.sender] += amount;
        totalBorrowedTETH += amount;
        
        tETH_balanceOf[address(this)] -= amount;
        tETH_balanceOf[msg.sender] += amount;
        
        emit Transfer(address(this), msg.sender, amount);
        emit Borrow(msg.sender, address(this), amount);
    }
    
    // ============ Repay Functions ============
    
    function repayANKR() external payable whenNotPaused nonReentrant {
        require(msg.value > 0, "ZERO_AMOUNT");
        
        uint256 debt = debtANKR[msg.sender];
        require(debt > 0, "NO_DEBT");
        
        uint256 repayAmount = msg.value > debt ? debt : msg.value;
        uint256 refund = msg.value - repayAmount;
        
        debtANKR[msg.sender] -= repayAmount;
        totalBorrowedANKR -= repayAmount;
        
        if (refund > 0) {
            (bool success, ) = msg.sender.call{value: refund}("");
            require(success, "REFUND_FAILED");
        }
        
        emit Repay(msg.sender, address(0), repayAmount);
    }
    
    function repayTETH(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        
        uint256 debt = debtTETH[msg.sender];
        require(debt > 0, "NO_DEBT");
        
        uint256 repayAmount = amount > debt ? debt : amount;
        require(tETH_balanceOf[msg.sender] >= repayAmount, "INSUFFICIENT_BALANCE");
        
        tETH_balanceOf[msg.sender] -= repayAmount;
        tETH_balanceOf[address(this)] += repayAmount;
        
        debtTETH[msg.sender] -= repayAmount;
        totalBorrowedTETH -= repayAmount;
        
        emit Transfer(msg.sender, address(this), repayAmount);
        emit Repay(msg.sender, address(this), repayAmount);
    }
    
    // ============ Withdraw Functions ============
    
    function withdrawANKR(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        require(suppliedANKR[msg.sender] >= amount, "INSUFFICIENT_SUPPLY");
        
        uint256 remainingSupply = (suppliedANKR[msg.sender] - amount) + suppliedTETH[msg.sender];
        uint256 totalDebt = debtANKR[msg.sender] + debtTETH[msg.sender];
        require(totalDebt <= remainingSupply, "INSUFFICIENT_COLLATERAL");
        
        require(address(this).balance >= amount, "INSUFFICIENT_LIQUIDITY");
        
        suppliedANKR[msg.sender] -= amount;
        totalSuppliedANKR -= amount;
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "TRANSFER_FAILED");
        
        emit Withdraw(msg.sender, address(0), amount);
    }
    
    function withdrawTETH(uint256 amount) external whenNotPaused nonReentrant {
        require(amount > 0, "ZERO_AMOUNT");
        require(suppliedTETH[msg.sender] >= amount, "INSUFFICIENT_SUPPLY");
        
        uint256 remainingSupply = suppliedANKR[msg.sender] + (suppliedTETH[msg.sender] - amount);
        uint256 totalDebt = debtANKR[msg.sender] + debtTETH[msg.sender];
        require(totalDebt <= remainingSupply, "INSUFFICIENT_COLLATERAL");
        
        require(tETH_balanceOf[address(this)] >= amount, "INSUFFICIENT_LIQUIDITY");
        
        suppliedTETH[msg.sender] -= amount;
        totalSuppliedTETH -= amount;
        
        tETH_balanceOf[address(this)] -= amount;
        tETH_balanceOf[msg.sender] += amount;
        
        emit Transfer(address(this), msg.sender, amount);
        emit Withdraw(msg.sender, address(this), amount);
    }
    
    // ============ View Functions ============
    
    function getUserSupplyANKR(address user) external view returns (uint256) {
        return suppliedANKR[user];
    }
    
    function getUserSupplyTETH(address user) external view returns (uint256) {
        return suppliedTETH[user];
    }
    
    function getUserDebtANKR(address user) external view returns (uint256) {
        return debtANKR[user];
    }
    
    function getUserDebtTETH(address user) external view returns (uint256) {
        return debtTETH[user];
    }
    
    function getUserHealth(address user) external view returns (uint256 collateral, uint256 debt) {
        collateral = suppliedANKR[user] + suppliedTETH[user];
        debt = debtANKR[user] + debtTETH[user];
    }
    
    function getPoolTotalSupplied() external view returns (uint256 ankr, uint256 teth) {
        ankr = totalSuppliedANKR;
        teth = totalSuppliedTETH;
    }
    
    function getPoolTotalBorrowed() external view returns (uint256 ankr, uint256 teth) {
        ankr = totalBorrowedANKR;
        teth = totalBorrowedTETH;
    }
    
    function getPoolLiquidity() external view returns (uint256 ankr, uint256 teth) {
        ankr = address(this).balance;
        teth = tETH_balanceOf[address(this)];
    }
    
    // Allow contract to receive ANKR
    receive() external payable {}
}
